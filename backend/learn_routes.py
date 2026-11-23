"""Handlers for Learn a style and the token editor (spec 06). Listed in ``routes.py``
``LEARN_ROUTES``. The contract for spec 00's screens is in
``.kiro/specs/06-learn-style/design.md`` ("Screen contract").

A draft id is a project id, so the project routes (chat, changed, jobs, cancel) and
spec 03's preview work on drafts as they are.
"""

from __future__ import annotations

import asyncio
import re
import uuid
from pathlib import Path
from typing import Any

from aiohttp import web

from . import _host, job_files, paths, projects, safe_path, styles_user

STILL = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,80}\.(png|jpg)$")
CHUNK = 1 << 20


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


async def _body(request: Any) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001 - any bad body is the same refusal
        return {}
    return data if isinstance(data, dict) else {}


def _data(ctx: Any) -> Path:
    _host.bind(ctx)
    data = paths.data()
    styles_user.use_data(data)
    return data


def _draft_id(request: Any) -> str:
    return str(request.match_info.get("draft_id", ""))


def _latest(project: Path, kind: str) -> dict[str, Any] | None:
    for state in job_files.list_jobs(project):
        if state.get("kind") == kind:
            state["message"] = _host.scrub(str(state.get("message") or ""))
            return state
    return None


def _view(data: Path, draft_id: str) -> dict[str, Any]:
    """Everything the Learn a style screen shows for one draft."""
    project = styles_user.draft(data, draft_id)
    refs = styles_user.refs_dir(data, draft_id)
    analysis = job_files.read_json(refs / "analysis.json")
    compare = _latest(project, "style_compare")
    meta = projects.meta(project)
    return {
        "draft": {"id": draft_id, "title": _host.scrub(str(meta.get("title", ""))), "chat": meta.get("chat"),
                  **meta["styleDraft"], "hasVideo": styles_user.reference_video(data, draft_id) is not None},
        "tokens": styles_user.draft_tokens(project),
        "analysis": analysis.get("derived") if isinstance(analysis, dict) else None,
        "analysisErrors": analysis.get("errors") if isinstance(analysis, dict) else None,
        "stills": analysis.get("stills", []) if isinstance(analysis, dict) else [],
        "contact": (refs / "contact.png").is_file(),
        "analyzeJob": _latest(project, "style_analyze"),
        "compareJob": compare,
        "compare": [Path(f).name for f in ((compare or {}).get("result") or {}).get("files", [])],
        "lastRender": meta.get("lastRender"),
        "changed": projects.changed(project),
    }


def _start(project: Path, kind: str, args: dict[str, Any] | None = None) -> str:
    """Queue a job, or hand back the one of that kind already queued or running."""
    return styles_user.active_job(project, kind) or job_files.submit(project, kind, args or {})


class _TooBig(Exception):
    pass


async def drop(request: Any, ctx: Any) -> web.Response:
    """``POST /styles/learn``: a multipart ``video`` upload, or JSON ``{path}`` of a local file.

    Any failure (a refusal, a file over 2 GB, the page going away mid-upload) removes the
    part file and the draft made for it, so no hidden draft is left behind."""
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_learn")) is not None:
        return denied
    ctype = str(getattr(request, "content_type", "") or "")
    made: str | None = None
    tmp: Path | None = None

    def clean() -> None:
        if tmp is not None:
            tmp.unlink(missing_ok=True)
        if made is not None:
            try:
                styles_user.discard_draft(data, made, force=True)
            except (OSError, ValueError, safe_path.PathRefused):
                pass

    try:
        if ctype.startswith("multipart/"):
            reader = await request.multipart()
            part = await reader.next()
            while part is not None and getattr(part, "name", "") != "video":
                part = await reader.next()
            if part is None:
                return _refuse("Send the video in a form field named video", 400, "no_video")
            name = styles_user.video_name(str(part.filename or ""))
            draft = await asyncio.to_thread(styles_user.create_draft, data, "", "Learned style")
            made = draft["id"]
            folder = styles_user.refs_dir(data, made)
            folder.mkdir(parents=True, exist_ok=True)
            tmp = folder / f".{uuid.uuid4().hex[:8]}.part"
            size = 0
            with tmp.open("wb") as fh:
                while chunk := await part.read_chunk(CHUNK):
                    size += len(chunk)
                    if size > styles_user.MAX_VIDEO:
                        raise _TooBig
                    fh.write(chunk)
            await asyncio.to_thread(styles_user.finish_video, data, made, tmp, name)
            tmp = None
        else:
            body = await _body(request)
            raw = str(body.get("path") or body.get("url") or "")
            styles_user.refuse_url(raw)
            if not raw:
                return _refuse("Drop a video file", 400, "no_video")
            src = Path(raw).expanduser()
            styles_user.video_name(src.name)
            if not src.is_absolute() or not src.is_file():
                return _refuse("That video file was not found", 400, "no_video")
            draft = await asyncio.to_thread(styles_user.create_draft, data, str(body.get("from") or ""),
                                            "Learned style")
            made = draft["id"]
            await asyncio.to_thread(styles_user.attach_video, data, made, src)
    except _TooBig:
        await asyncio.to_thread(clean)
        return _refuse("That video is over 2 GB", 413, "too_big")
    except (ValueError, safe_path.PathRefused, OSError) as exc:
        await asyncio.to_thread(clean)
        return _refuse(str(exc) if not isinstance(exc, OSError) else "The video could not be copied", 400,
                       "bad_video")
    except BaseException:  # the upload was cut off: nothing half-made stays
        clean()
        raise
    project = styles_user.draft(data, made)
    job = _start(project, "style_analyze")
    _host.audit("style_learn", "ok", resources=made)
    return web.json_response({**_view(data, made), "job": job}, status=201)


async def list_drafts(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    """``GET /styles/learn/drafts``: unsaved drafts for Home's Style drafts row."""
    data = _data(ctx)
    drafts = await asyncio.to_thread(styles_user.list_drafts, data)
    for d in drafts:
        d["title"] = _host.scrub(d["title"])
    return web.json_response({"drafts": drafts})


async def discard(request: Any, ctx: Any) -> web.Response:
    """``DELETE /styles/learn/{draft_id}``: delete an unsaved draft and its copied video."""
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_discard")) is not None:
        return denied
    draft_id = _draft_id(request)
    try:
        await asyncio.to_thread(styles_user.discard_draft, data, draft_id)
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    except RuntimeError as exc:
        return _refuse(str(exc), 409, "busy")
    _host.audit("style_discard", "ok", resources=draft_id)
    return web.json_response({"deleted": draft_id})


async def new_style(request: Any, ctx: Any) -> web.Response:
    """``POST /styles/learn/new``: New style (``{}``) or Duplicate (``{from: style id}``)."""
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_new")) is not None:
        return denied
    body = await _body(request)
    try:
        draft = await asyncio.to_thread(styles_user.create_draft, data, str(body.get("from") or ""),
                                        str(body.get("title") or "New style")[:80])
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 400, "bad_style")
    _host.audit("style_new", "ok", resources=draft["id"])
    return web.json_response(_view(data, draft["id"]), status=201)


async def fonts(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    _host.bind(ctx)
    return web.json_response({"fonts": styles_user.bundled_fonts(),
                              "eases": ["none", "power1.out", "power2.out", "power3.out", "power4.out",
                                        "sine.out", "expo.out", "circ.out", "back.out(1.4)", "back.out(1.7)",
                                        "elastic.out(1, 0.5)", "power2.inOut", "sine.inOut"]})


async def read_draft(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    try:
        view = await asyncio.to_thread(_view, data, _draft_id(request))
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    return web.json_response(view)


async def read_analysis(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    try:
        styles_user.draft(data, _draft_id(request))
        analysis = job_files.read_json(styles_user.refs_dir(data, _draft_id(request)) / "analysis.json")
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    if not isinstance(analysis, dict):
        return _refuse("Not measured yet", 404, "no_analysis")
    return web.json_response(analysis)


async def still(request: Any, ctx: Any) -> web.StreamResponse:
    """``GET /styles/learn/{draft_id}/stills/{name}``: a reference still, the contact
    sheet, or a ``style_compare`` picture."""
    data = _data(ctx)
    name = str(request.match_info.get("name", ""))
    if not STILL.match(name):
        return _refuse("No such still", 404, "no_still")
    try:
        project = styles_user.draft(data, _draft_id(request))
        refs = styles_user.refs_dir(data, _draft_id(request))
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    for path in (refs / "frames" / name, refs / name, *(project / "snapshots" / "compare").rglob(name)):
        if path.is_file() and path.parent.name != "work":
            return web.FileResponse(path, headers={"Cache-Control": "no-store"})
    return _refuse("No such still", 404, "no_still")


async def put_tokens(request: Any, ctx: Any) -> web.Response:
    """``PUT /styles/learn/{draft_id}/tokens``: ``{tokens: <partial tokens.json>}``."""
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_tokens")) is not None:
        return denied
    body = await _body(request)
    try:
        tokens = await asyncio.to_thread(styles_user.write_tokens, data, _draft_id(request), body.get("tokens") or {})
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_draft")
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_tokens")
    project = styles_user.draft(data, _draft_id(request))
    return web.json_response({"tokens": tokens, "changed": projects.changed(project)})


async def analyze(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_analyze")) is not None:
        return denied
    try:
        project = styles_user.draft(data, _draft_id(request))
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    if styles_user.reference_video(data, project.name) is None:
        return _refuse("Drop a video first", 400, "no_video")
    _host.audit("style_analyze", "ok", resources=project.name)
    return web.json_response({"job": _start(project, "style_analyze")}, status=202)


async def compare(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_compare")) is not None:
        return denied
    body = await _body(request)
    try:
        project = styles_user.draft(data, _draft_id(request))
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    if styles_user.reference_video(data, project.name) is None:
        return _refuse("This draft has no reference video to compare against.", 400, "no_video")
    return web.json_response({"job": _start(project, "style_compare", {"at": body.get("at")})}, status=202)


async def save(request: Any, ctx: Any) -> web.Response:
    """``POST /styles/learn/{draft_id}/save``: ``{name, summary?, keepVideo?}``."""
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_save")) is not None:
        return denied
    body = await _body(request)
    try:
        saved = await asyncio.to_thread(styles_user.save, data, _draft_id(request), str(body.get("name") or ""),
                                        str(body.get("summary") or ""), bool(body.get("keepVideo")))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_draft")
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_style")
    _host.audit("style_save", "ok", resources=saved["id"])
    return web.json_response({"style": saved}, status=201)


async def delete_video(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_video_delete")) is not None:
        return denied
    try:
        gone = await asyncio.to_thread(styles_user.delete_video, data, _draft_id(request))
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 404, "no_draft")
    _host.audit("style_video_delete", "ok", resources=_draft_id(request))
    return web.json_response({"deleted": gone})


async def delete_style(request: Any, ctx: Any) -> web.Response:
    data = _data(ctx)
    if (denied := await _host.require_owner(ctx, request, "style_delete")) is not None:
        return denied
    style_id = str(request.match_info.get("style_id", ""))
    try:
        await asyncio.to_thread(styles_user.delete_style, data, style_id)
    except ValueError as exc:
        return _refuse(str(exc), 404, "no_style")
    _host.audit("style_delete", "ok", resources=style_id)
    return web.json_response({"deleted": style_id})


# Fixed paths before ``{draft_id}``: the first match wins.
ROUTES = (
    ("POST", "/styles/learn", drop),
    ("POST", "/styles/learn/new", new_style),
    ("GET", "/styles/learn/fonts", fonts),
    ("GET", "/styles/learn/drafts", list_drafts),
    ("GET", "/styles/learn/{draft_id}", read_draft),
    ("DELETE", "/styles/learn/{draft_id}", discard),
    ("GET", "/styles/learn/{draft_id}/analysis", read_analysis),
    ("GET", "/styles/learn/{draft_id}/stills/{name}", still),
    ("PUT", "/styles/learn/{draft_id}/tokens", put_tokens),
    ("POST", "/styles/learn/{draft_id}/analyze", analyze),
    ("POST", "/styles/learn/{draft_id}/compare", compare),
    ("POST", "/styles/learn/{draft_id}/save", save),
    ("DELETE", "/styles/learn/{draft_id}/video", delete_video),
    ("DELETE", "/styles/mine/{style_id}", delete_style),
)
