"""Handlers for the editor (spec 03). Listed in ``routes.py`` ``EDITOR_ROUTES``.

The route table and payload shapes the UI calls are in
``.kiro/specs/03-editor/design.md`` ("Routes for the UI"). Read routes scrub
agent text; every mutating route calls the owner gate first, then audits.
"""

from __future__ import annotations

import asyncio
import mimetypes
import os
import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path
from typing import Any, Awaitable, Callable

from aiohttp import web

from . import _host, editor, hf_runner, job_files, paths, project_files, project_jobs, projects, safe_path, timeline

NO_STORE = "no-store"
#: Served HTML and SVG are agent-written documents. Script may run (the composition
#: needs it), but only from this origin: no web loads, no forms, no plugins.
FILE_CSP = ("default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; "
            "form-action 'none'; base-uri 'self'; frame-ancestors 'self'")

#: Compositions write ``window.__timelines[id]`` from inline scripts, but the player
#: injects the runtime (which makes that object) only after the page loads. HyperFrames'
#: own preview adds it first; so does this route, for the root index.html only.
TIMELINES_SHIM = "<script>window.__timelines = window.__timelines || {};</script>"
_HEAD = re.compile(r"<head\b[^>]*>", re.I)


def with_timelines(text: str) -> str:
    m = _HEAD.search(text)
    return f"{text[:m.end()]}{TIMELINES_SHIM}{text[m.end():]}" if m else TIMELINES_SHIM + text


#: The player and its runtime, served from the installed engine so preview needs no network.
#: Set ``runtime-src`` on ``<hyperframes-player>`` to the second URL.
PLAYER_FILES = {
    "hyperframes-player.js": ("@hyperframes/player/dist/hyperframes-player.global.js", "text/javascript"),
    "hyperframe.runtime.iife.js": ("@hyperframes/core/dist/hyperframe.runtime.iife.js", "text/javascript"),
}


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


def _clean(value: Any) -> Any:
    """Every string in a JSON answer through the scrubber."""
    if isinstance(value, str):
        return _host.scrub(value)
    if isinstance(value, dict):
        return {k: _clean(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_clean(v) for v in value]
    return value


async def _body(request: Any) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001 - any bad body is the same refusal
        return {}
    return data if isinstance(data, dict) else {}


Work = Callable[[Any], Any]


async def _do(request: Any, ctx: Any, operation: str | None, work: Work) -> web.Response:
    """Bind, gate (when *operation*), find the project, run *work* off the loop, answer.

    *work* gets the project folder and returns the JSON answer.
    """
    _host.bind(ctx)
    if operation and (denied := await _host.require_owner(ctx, request, operation)) is not None:
        return denied
    try:
        project = safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    try:
        answer = await asyncio.to_thread(work, project)
    except editor.Conflict as exc:
        return _refuse(str(exc), 409, "changed")
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 400, "bad_path")
    except (ValueError, hf_runner.Refusal, _host.SandboxUnavailableError) as exc:
        if operation:
            _host.audit(operation, "error", resources=project.name, error=str(exc))
        return _refuse(str(exc), 400, "refused")
    except FileNotFoundError:
        return _fail(operation, project, "A project file is missing; it may have been moved or deleted", 404,
                     "missing")
    except OSError:
        return _fail(operation, project, "A project file is busy or could not be written; try again", 409, "busy")
    if operation:
        _host.audit(operation, "ok", resources=project.name)
    return web.json_response(_clean(answer))


def _fail(operation: str | None, project: Any, message: str, status: int, code: str) -> web.Response:
    if operation:
        _host.audit(operation, "error", resources=project.name, error=message)
    return _refuse(message, status, code)


# ── preview files and the player ────────────────────────────────────────────


async def serve_file(request: Any, ctx: Any) -> web.StreamResponse:
    _host.bind(ctx)
    parts = [request.match_info[f"p{i}"] for i in range(1, editor.MAX_DEPTH + 1) if f"p{i}" in request.match_info]
    try:
        project = safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))
        path, ctype = editor.file_for(project, parts)
    except safe_path.PathRefused:
        return _refuse("not found", 404, "no_file")
    headers = {"Cache-Control": NO_STORE, "X-Content-Type-Options": "nosniff"}
    if ctype in ("text/html", "image/svg+xml"):
        headers["Content-Security-Policy"] = FILE_CSP
    if not editor.is_text(ctype):
        return web.FileResponse(path, headers={**headers, "Content-Type": ctype})
    if path.stat().st_size > editor.MAX_TEXT_BYTES:
        return _refuse("That text file is too large to preview", 413, "too_large")
    text = await asyncio.to_thread(path.read_text, encoding="utf-8", errors="replace")
    if parts == ["index.html"]:
        text = with_timelines(text)
    headers["Content-Type"] = f"{ctype}; charset=utf-8"
    return web.Response(body=_host.scrub(text).encode("utf-8"), headers=headers)


async def serve_player(request: Any, ctx: Any) -> web.StreamResponse:
    _host.bind(ctx)
    entry = PLAYER_FILES.get(request.match_info.get("name", ""))
    if entry is None:
        return _refuse("not found", 404, "no_file")
    path = paths.engine_dir() / "node_modules" / entry[0]
    if not path.is_file():
        return _refuse("The video engine is not installed yet", 404, "no_engine")
    # Vendor code from the pinned engine, not agent text: served as is.
    return web.FileResponse(path, headers={"Content-Type": entry[1], "Cache-Control": "max-age=3600",
                                           "X-Content-Type-Options": "nosniff"})


# ── variables, scenes, text ─────────────────────────────────────────────────


async def get_variables(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, None, lambda p: {"variables": editor.variables(p)})


async def put_variables(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)
    return await _do(request, ctx, "editor_variables",
                     lambda p: {"variables": editor.set_variables(p, body.get("values"))})


async def put_scene_order(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)
    return await _do(request, ctx, "editor_scene_order",
                     lambda p: {"scenes": editor.reorder(p, body.get("order")), "duration": projects.duration(p)})


async def put_text(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)

    def work(p: Any) -> dict[str, Any]:
        editor.set_text(p, str(body.get("file") or ""), str(body.get("id") or ""), body.get("text"))
        return {"ok": True}

    return await _do(request, ctx, "editor_text", work)


async def get_scene_fields(request: Any, ctx: Any) -> web.Response:
    scene = request.match_info.get("scene_id", "")
    return await _do(request, ctx, None, lambda p: editor.scene_fields(p, scene))


async def put_scene_fields(request: Any, ctx: Any) -> web.Response:
    scene = request.match_info.get("scene_id", "")
    body = await _body(request)
    return await _do(request, ctx, "editor_scene_fields", lambda p: editor.set_scene_values(p, scene, body.get("values")))


# ── timeline and undo ───────────────────────────────────────────────────────


async def get_timeline(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, None, lambda p: {**timeline.read(p), "undo": editor.undo_info(p)})


async def post_timeline(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)
    return await _do(request, ctx, "editor_timeline",
                     lambda p: {**timeline.edit(p, body), "undo": editor.undo_info(p)})


async def post_undo(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, "editor_undo", lambda p: {"undone": editor.undo(p)})


# ── notes ───────────────────────────────────────────────────────────────────


async def get_notes(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, None, lambda p: {"notes": editor.notes(p)})


async def post_note(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)
    return await _do(request, ctx, "editor_note_add", lambda p: {"note": editor.add_note(p, body)})


async def remove_note(request: Any, ctx: Any) -> web.Response:
    note_id = request.match_info.get("note_id", "")

    def work(p: Any) -> dict[str, Any]:
        editor.remove_note(p, note_id)
        return {"removed": note_id}

    return await _do(request, ctx, "editor_note_remove", work)


async def send_notes(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, "editor_notes_send", editor.send)


# ── render queue ────────────────────────────────────────────────────────────


async def post_render(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)

    def work(p: Any) -> dict[str, Any]:
        fmt, quality, fps = project_jobs.render_options(body)
        return {"job": job_files.submit(p, "render", {"format": fmt, "quality": quality, "fps": fps})}

    return await _do(request, ctx, "editor_render", work)


def _reports(p: Any) -> dict[str, Any]:
    out = []
    for path in sorted((p / "renders").glob("*.report.json"), reverse=True):
        data = job_files.read_json(path)
        if isinstance(data, dict):
            out.append({**data, "path": str(p / str(data.get("file", "")))})
    return {"renders": out, "folder": str(p / "renders")}


async def get_renders(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, None, _reports)


def _render_output(p: Path, n: str) -> tuple[dict[str, Any], Path]:
    """Render *n*'s report and its output (a file, or a folder of PNG frames), inside ``renders/``."""
    if not n.isdigit() or len(n) > 6:
        raise ValueError("n must be a render number")
    data = job_files.read_json(p / "renders" / f"{int(n):03d}.report.json")
    if not isinstance(data, dict):
        raise ValueError(f"No render {n}")
    target = safe_path.inside(p / "renders", str(data.get("file", "")).removeprefix("renders/"))
    if target == (p / "renders").resolve() or not target.exists():
        raise ValueError("That render file is gone")
    return data, target


async def reveal_render(request: Any, ctx: Any) -> web.Response:
    """Show in folder: the OS file manager with the render selected. Fixed argv, no shell."""
    n = request.match_info.get("n", "")

    def work(p: Any) -> dict[str, Any]:
        data, target = _render_output(p, n)
        if sys.platform == "darwin":
            argv = ["open", "-R", str(target)]
        elif sys.platform.startswith("win"):
            argv = ["explorer", f"/select,{target}"]
        else:
            argv = ["xdg-open", str(target.parent)]
        # shortcut: a plain launch of the OS file manager; swap for a host seam if Kiro Crew adds one.
        subprocess.Popen(argv, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return {"shown": data.get("file")}

    return await _do(request, ctx, "editor_reveal", work)


class _TempFileResponse(web.FileResponse):
    """A :class:`web.FileResponse` that deletes its file once it has been sent (or failed to)."""

    def __init__(self, path: Path, **kwargs: Any) -> None:
        super().__init__(path, **kwargs)
        self.temp_path = path

    async def prepare(self, request: Any) -> Any:
        try:
            return await super().prepare(request)
        finally:
            self.temp_path.unlink(missing_ok=True)


def _zip_frames(folder: Path) -> Path:
    """The PNG frames of *folder* in a temporary zip (stored: PNGs are already compressed)."""
    fd, name = tempfile.mkstemp(prefix="motioncut-", suffix=".zip")
    out = Path(name)
    try:
        with os.fdopen(fd, "wb") as fh, zipfile.ZipFile(fh, "w", zipfile.ZIP_STORED) as zf:
            for f in sorted(folder.rglob("*")):
                if f.is_file() and not f.is_symlink() and not f.name.startswith("."):
                    zf.write(f, f"{folder.name}/{f.relative_to(folder).as_posix()}")
    except BaseException:
        out.unlink(missing_ok=True)
        raise
    return out


async def download_render(request: Any, ctx: Any) -> web.StreamResponse:
    """Download: render *n*'s file as an attachment; PNG frames come as one zip."""
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "editor_download")) is not None:
        return denied
    try:
        project = safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    n = request.match_info.get("n", "")
    try:
        _, target = await asyncio.to_thread(_render_output, project, n)
        base = f"{project.name}-render-{int(n):03d}"
        if target.is_dir():
            path, name, ctype = await asyncio.to_thread(_zip_frames, target), f"{base}-frames.zip", "application/zip"
            response: web.FileResponse = _TempFileResponse(path, headers={"Content-Type": ctype})
        else:
            name = base + target.suffix.lower()
            ctype = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            response = web.FileResponse(target, headers={"Content-Type": ctype})
    except safe_path.PathRefused as exc:
        return _fail("editor_download", project, str(exc), 400, "bad_path")
    except ValueError as exc:
        return _fail("editor_download", project, str(exc), 404, "missing")
    except OSError:
        return _fail("editor_download", project, "The render could not be read; try again", 409, "busy")
    # *name* is built from the project id (``[a-z0-9-]``) and a number, so it needs no quoting.
    response.headers.update({"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": NO_STORE,
                             "X-Content-Type-Options": "nosniff"})
    _host.audit("editor_download", "ok", resources=project.name)
    return response


# ── files panel ─────────────────────────────────────────────────────────────

UPLOAD_CHUNK = 1 << 20


class _TooBig(Exception):
    pass


async def get_files(request: Any, ctx: Any) -> web.Response:
    return await _do(request, ctx, None, project_files.listing)


async def post_files(request: Any, ctx: Any) -> web.Response:
    """``POST /projects/{id}/files``: multipart ``file`` (one or more), optional ``folder`` (``assets/...``).

    Each file is streamed to a hidden part file, then renamed into place, so a cut-off
    upload leaves nothing behind. Answers ``{added: [entry]}``.
    """
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "editor_file_add")) is not None:
        return denied
    try:
        project = safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    if not str(getattr(request, "content_type", "") or "").startswith("multipart/"):
        return _refuse("Send the files as a multipart form", 400, "no_file")
    added: list[dict[str, Any]] = []
    folder_rel = "assets"
    part_path = None
    try:
        reader = await request.multipart()
        while (part := await reader.next()) is not None:
            if getattr(part, "name", "") == "folder":
                folder_rel = (await part.text()).strip() or "assets"
                continue
            if getattr(part, "name", "") != "file":
                continue
            name = project_files.safe_name(str(part.filename or ""))
            folder = await asyncio.to_thread(project_files.folder_for, project, folder_rel)
            part_path = project_files.part_file(folder)
            size = 0
            with part_path.open("wb") as fh:
                while chunk := await part.read_chunk(UPLOAD_CHUNK):
                    size += len(chunk)
                    if size > project_files.MAX_UPLOAD:
                        raise _TooBig
                    fh.write(chunk)
            added.append(await asyncio.to_thread(project_files.finish, project, part_path, folder, name))
            part_path = None
    except _TooBig:
        return _fail("editor_file_add", project, "That file is over 1 GB", 413, "too_big")
    except (ValueError, safe_path.PathRefused) as exc:
        return _fail("editor_file_add", project, str(exc), 400, "bad_file")
    except OSError:
        return _fail("editor_file_add", project, "The file could not be saved; try again", 409, "busy")
    finally:
        if part_path is not None:
            part_path.unlink(missing_ok=True)
    if not added:
        return _refuse("Send at least one file in a form field named file", 400, "no_file")
    _host.audit("editor_file_add", "ok", resources=project.name)
    return web.json_response(_clean({"added": added}), status=201)


async def remove_file(request: Any, ctx: Any) -> web.Response:
    body = await _body(request)
    return await _do(request, ctx, "editor_file_remove",
                     lambda p: {"removed": project_files.remove(p, str(body.get("path") or ""))})


def _file_paths() -> list[str]:
    return ["/projects/{project_id}/files/" + "/".join(f"{{p{i}}}" for i in range(1, d + 1))
            for d in range(1, editor.MAX_DEPTH + 1)]


_Handler = Callable[[Any, Any], Awaitable[Any]]

ROUTES: tuple[tuple[str, str, _Handler], ...] = (
    ("GET", "/player/{name}", serve_player),
    *(("GET", path, serve_file) for path in _file_paths()),
    ("GET", "/projects/{project_id}/variables", get_variables),
    ("PUT", "/projects/{project_id}/variables", put_variables),
    ("PUT", "/projects/{project_id}/scenes/order", put_scene_order),
    ("PUT", "/projects/{project_id}/text", put_text),
    ("GET", "/projects/{project_id}/scenes/{scene_id}/fields", get_scene_fields),
    ("PUT", "/projects/{project_id}/scenes/{scene_id}/fields", put_scene_fields),
    ("GET", "/projects/{project_id}/timeline", get_timeline),
    ("POST", "/projects/{project_id}/timeline", post_timeline),
    ("POST", "/projects/{project_id}/undo", post_undo),
    ("GET", "/projects/{project_id}/notes", get_notes),
    ("POST", "/projects/{project_id}/notes", post_note),
    ("POST", "/projects/{project_id}/notes/send", send_notes),
    ("POST", "/projects/{project_id}/notes/{note_id}/remove", remove_note),
    ("POST", "/projects/{project_id}/render", post_render),
    ("GET", "/projects/{project_id}/renders", get_renders),
    ("POST", "/projects/{project_id}/renders/{n}/reveal", reveal_render),
    ("GET", "/projects/{project_id}/renders/{n}/download", download_render),
    ("GET", "/projects/{project_id}/files", get_files),
    ("POST", "/projects/{project_id}/files", post_files),
    ("POST", "/projects/{project_id}/files/remove", remove_file),
)
