"""Motioncut's own MCP tool server: newline-delimited JSON-RPC over stdio.

Declared in each agent file's ``mcpServers.motioncut`` and started by Kiro Crew,
sandboxed, once per agent session. Standard library only, so it needs no
``requirements.txt`` (and so no pip install into the gateway).

Every tool call prompts the user (Kiro Crew strips ``autoApprove`` from app
servers), so the tools are few and each does a whole step. Files-only tools run
here; tools that start Chrome or do slow work (check, snapshot, render) write a
request file that the app backend's runner picks up, and wait for it
(spec 02 design.md, "Where each tool runs"). This process never reads ``secrets/``: voice, music and sound tools hand the
work to the backend, which alone reads the ElevenLabs key (spec 04).

Usage: ``python mcp/server.py --data <app data dir>``.
"""

from __future__ import annotations

import base64
import json
import os
import sys
import time
from pathlib import Path
from typing import Any, Callable

APP_ROOT = Path(__file__).resolve().parent.parent
if str(APP_ROOT) not in sys.path:  # Kiro Crew starts us isolated (-I): no script dir on sys.path
    sys.path.insert(0, str(APP_ROOT))

from backend import blocks, job_files, lint, projects, safe_path, styles, styles_user  # noqa: E402

SERVER_NAME = "motioncut"
SERVER_VERSION = "0.0.1"
PROTOCOL_VERSION = "2025-06-18"
#: The agent files give each call 120 s; tools hand back a job id before that.
WAIT = 100.0
#: A request no runner touched by then means the app's backend is off.
PICKUP = 20.0
MAX_WRITE = 2_000_000
MAX_READ = 200_000


class ToolError(Exception):
    """A refusal or failure; ``str()`` is shown to the agent as the tool's answer."""


class Context:
    def __init__(self, data: Path | None) -> None:
        self.data = data
        if data is not None:
            styles_user.use_data(data)  # saved styles show in style_list and project_create

    @property
    def projects(self) -> Path:
        if self.data is None:
            raise ToolError("Motioncut was started without its data folder (--data)")
        return self.data / "projects"

    def project(self, project_id: Any) -> Path:
        try:
            return safe_path.project_dir(self.projects, str(project_id or ""))
        except safe_path.PathRefused as exc:
            raise ToolError(str(exc)) from None


# ── result helpers ──────────────────────────────────────────────────────────

Content = list[dict[str, Any]]


def text(value: Any) -> Content:
    body = value if isinstance(value, str) else json.dumps(value, indent=2, ensure_ascii=False)
    return [{"type": "text", "text": body}]


def _wait(project: Path, kind: str, args: dict[str, Any], timeout: float) -> dict[str, Any]:
    """Submit a runner job and wait for it; a still-running job comes back as is."""
    job_id = job_files.submit(project, kind, args)
    deadline = time.monotonic() + timeout
    picked = time.monotonic() + PICKUP
    while True:
        state = job_files.read(project, job_id)
        if state.get("state") in job_files.TERMINAL:
            return state
        if not job_files.state_path(project, job_id).exists() and time.monotonic() > picked:
            raise ToolError(
                f"Job {job_id} was not picked up. The Motioncut app may be off: open its page "
                "in Kiro Crew, finish the setup card, then try again."
            )
        if time.monotonic() >= deadline:
            return state
        time.sleep(0.25)


def _failed(state: dict[str, Any]) -> None:
    if state.get("state") in {"failed", "cancelled"}:
        raise ToolError(f"{state.get('kind', 'job')} {state.get('state')}: {state.get('message', '')}")


# ── tools ───────────────────────────────────────────────────────────────────


def t_project_create(ctx: Context, a: dict[str, Any]) -> Content:
    try:
        data = projects.create(ctx.projects, str(a.get("title", "")), str(a.get("ratio") or "16:9"),
                               str(a.get("style") or ""))
    except (ValueError, safe_path.PathRefused) as exc:
        raise ToolError(str(exc)) from None
    project = ctx.project(data["id"])
    return text({
        "project": data["id"], "ratio": data["ratio"], "style": data["style"],
        "scenes": projects.hosts((project / "index.html").read_text(encoding="utf-8")),
        "next": "The starter's example scenes are mounted. Write brief.md and storyboard.md, then "
                "replace the example scenes with block_add or file_write.",
    })


def t_project_read(ctx: Context, a: dict[str, Any]) -> Content:
    data = projects.read(ctx.projects, ctx.project(a.get("project")).name)
    data.pop("path", None)
    return text(data)


def t_style_list(ctx: Context, a: dict[str, Any]) -> Content:  # noqa: ARG001
    return text({"styles": styles.list_styles(APP_ROOT)})


def t_style_read(ctx: Context, a: dict[str, Any]) -> Content:  # noqa: ARG001
    try:
        return text(styles.read(APP_ROOT, str(a.get("style", ""))))
    except ValueError as exc:
        raise ToolError(str(exc)) from None


def t_block_list(ctx: Context, a: dict[str, Any]) -> Content:  # noqa: ARG001
    return text({"blocks": blocks.list_blocks(APP_ROOT)})


def t_block_add(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    params = a.get("params") or {}
    if not isinstance(params, dict):
        raise ToolError("params must be an object of the block's param ids")
    try:
        result = blocks.add(APP_ROOT, project, str(a.get("block", "")), str(a.get("scene", "")),
                            float(a.get("start", 0)), a.get("duration"), params)
    except (TypeError, ValueError) as exc:
        raise ToolError(str(exc)) from None
    projects.touch_changed(project)
    return text(result)


def _write(project: Path, rel: str, body: str) -> Content:
    if len(body.encode("utf-8")) > MAX_WRITE:
        raise ToolError("That file is over 2 MB; split it into scenes")
    try:
        target = safe_path.writable(project, rel)
    except safe_path.PathRefused as exc:
        raise ToolError(str(exc)) from None
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f".{target.name}.tmp")
    tmp.write_text(body, encoding="utf-8")
    os.replace(tmp, target)
    rel_posix = target.relative_to(project.resolve()).as_posix()
    projects.touch_changed(project)
    found = lint.lint(rel_posix, body)
    return text({"wrote": rel_posix, "bytes": len(body.encode("utf-8")),
                 "lint": found or ["clean"]})


def t_file_write(ctx: Context, a: dict[str, Any]) -> Content:
    body = a.get("text")
    if not isinstance(body, str):
        raise ToolError("text must be the whole file as a string")
    return _write(ctx.project(a.get("project")), str(a.get("path", "")), body)


def t_file_edit(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    old, new = a.get("old"), a.get("new")
    if not isinstance(old, str) or not old or not isinstance(new, str):
        raise ToolError("old must be the exact passage to change and new its replacement")
    try:
        target = safe_path.writable(project, str(a.get("path", "")))
    except safe_path.PathRefused as exc:
        raise ToolError(str(exc)) from None
    if not target.is_file():
        raise ToolError(f"{a.get('path')} does not exist; use file_write")
    body = target.read_text(encoding="utf-8")
    count = body.count(old)
    if count != 1:
        raise ToolError(f"old appears {count} times; give a passage that appears exactly once")
    return _write(project, str(a.get("path", "")), body.replace(old, new, 1))


def t_file_read(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    try:
        target = safe_path.inside(project, str(a.get("path", "")))
    except safe_path.PathRefused as exc:
        raise ToolError(str(exc)) from None
    if not target.is_file():
        raise ToolError(f"{a.get('path')} does not exist")
    raw = target.read_bytes()
    try:
        body = raw[:MAX_READ].decode("utf-8")
    except UnicodeDecodeError:
        raise ToolError(f"{a.get('path')} is not a text file") from None
    more = f"\n[... {len(raw) - MAX_READ} more bytes]" if len(raw) > MAX_READ else ""
    return text(body + more)


def t_check(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    state = _wait(project, "check", {}, WAIT)
    _failed(state)
    if state.get("state") != "done":
        return text(f"check is still running as job {state['id']}; call check again in a minute.")
    r = state.get("result") or {}
    head = (f"check: clean ({r.get('warnings', 0)} warning(s))" if r.get("ok")
            else f"check: {r.get('errors', 0)} error(s), {r.get('warnings', 0)} warning(s)")
    lines = [head, *r.get("findings", [])]
    if r.get("more"):
        lines.append(f"... {r['more']} more")
    return text("\n".join(lines))


def t_snapshot(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    state = _wait(project, "snapshot", {"at": a.get("at")}, WAIT)
    _failed(state)
    if state.get("state") != "done":
        return text(f"snapshot is still running as job {state['id']}; try again in a minute.")
    out: Content = []
    for frame in (state.get("result") or {}).get("frames", []):
        path = safe_path.inside(project, str(frame.get("file", "")))
        out.append({"type": "text", "text": f"Still at {frame.get('time')} s ({frame.get('file')})"})
        out.append({"type": "image", "mimeType": "image/png",
                    "data": base64.b64encode(path.read_bytes()).decode("ascii")})
    return out


def _render_answer(state: dict[str, Any]) -> Content:
    if state.get("state") == "done":
        r = state.get("result") or {}
        return text({"job": state.get("id"), "state": "done", "file": r.get("file"), "path": r.get("path"),
                     "sizeBytes": r.get("sizeBytes"), "duration": r.get("duration"),
                     "seconds": r.get("seconds")})
    return text({"job": state.get("id"), "state": state.get("state"), "progress": state.get("progress"),
                 "message": state.get("message"), "next": "call render_status with this job id"})


def t_render_start(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    quality = str(a.get("quality") or "draft")
    wait = max(0.0, min(WAIT, float(a.get("wait", WAIT))))
    state = _wait(project, "render", {"quality": quality}, wait)
    _failed(state)
    return _render_answer(state)


def t_render_status(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    try:
        state = job_files.wait(project, str(a.get("job", "")), min(WAIT, float(a.get("wait", 60))))
    except ValueError as exc:
        raise ToolError(str(exc)) from None
    if state.get("state") == "unknown":
        raise ToolError("No such job in this project")
    _failed(state)
    return _render_answer(state)


def t_notes_open(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    return text({"notes": [n for n in projects.notes(project) if n.get("status", "open") == "open"]})


def t_note_done(ctx: Context, a: dict[str, Any]) -> Content:
    project = ctx.project(a.get("project"))
    note_id, reply = str(a.get("id", "")), str(a.get("reply", ""))[:2000]
    items = projects.notes(project)
    for note in items:
        if str(note.get("id")) == note_id:
            note.update(status="done", reply=reply, doneAt=job_files.now())
            job_files.write_json(project / "notes.json", {"notes": items})
            projects.touch_changed(project)
            return text({"note": note_id, "status": "done"})
    raise ToolError(f"No note {note_id!r}; call notes_open")


def _voice(kind: str, keys: tuple[str, ...]) -> Callable[[Context, dict[str, Any]], Content]:
    """A spec 04 tool: the backend's runner does the work (provider calls never run here)."""

    def tool(ctx: Context, a: dict[str, Any]) -> Content:
        project = ctx.project(a.get("project"))
        state = _wait(project, kind, {k: a[k] for k in keys if k in a}, WAIT)
        _failed(state)
        if state.get("state") != "done":
            return text(f"{kind} is still running as job {state['id']}; call project_read in a minute.")
        result = dict(state.get("result") or {})
        result.pop("seconds", None)
        return text(result)

    return tool


# ── 06-learn-style ──────────────────────────────────────────────────────────


def _data(ctx: Context) -> Path:
    if ctx.data is None:
        raise ToolError("Motioncut was started without its data folder (--data)")
    return ctx.data


def _draft(ctx: Context, a: dict[str, Any]) -> Path:
    try:
        return styles_user.draft(_data(ctx), str(a.get("draft") or ""))
    except safe_path.PathRefused as exc:
        raise ToolError(f"{exc}. Call style_draft first, or use the draft id the page gave you.") from None


def _image(path: Path) -> dict[str, Any]:
    mime = "image/jpeg" if path.suffix.lower() == ".jpg" else "image/png"
    return {"type": "image", "mimeType": mime, "data": base64.b64encode(path.read_bytes()).decode("ascii")}


def t_style_draft(ctx: Context, a: dict[str, Any]) -> Content:
    data = _data(ctx)
    try:
        info = styles_user.create_draft(data, str(a.get("from") or ""), str(a.get("title") or "New style")[:80])
        if a.get("video"):
            styles_user.attach_video(data, info["id"], Path(str(a["video"])).expanduser())
    except (ValueError, safe_path.PathRefused) as exc:
        raise ToolError(f"{exc}. The user can drop the video on the Learn a style page instead.") from None
    except OSError:
        raise ToolError("Motioncut could not read that file from here. Ask the user to drop it on the "
                        "Learn a style page.") from None
    project = ctx.project(info["id"])
    return text({"draft": info["id"], "from": info["styleDraft"]["from"],
                 "video": bool(a.get("video")), "tokens": styles_user.draft_tokens(project),
                 "next": "style_analyze if there is a video; else ask about the look and call style_tokens."})


def t_style_analyze(ctx: Context, a: dict[str, Any]) -> Content:
    project = _draft(ctx, a)
    data = _data(ctx)
    refs = styles_user.refs_dir(data, project.name)
    done = job_files.read_json(refs / "analysis.json")
    if not isinstance(done, dict) or a.get("again"):
        if styles_user.reference_video(data, project.name) is None:
            raise ToolError("This draft has no video. Ask the user to drop one on the Learn a style page.")
        state = _wait(project, "style_analyze", {}, WAIT)
        _failed(state)
        if state.get("state") != "done":
            return text(f"style_analyze is still running as job {state['id']}; call style_analyze again "
                        "in a minute (without again).")
        done = job_files.read_json(refs / "analysis.json") or {}
    out = text({"draft": project.name, "measured": done.get("derived"), "errors": done.get("errors"),
                "stills": done.get("stills"), "next": "Read the stills, then write style.md and style_tokens."})
    for path in [refs / "contact.png", *sorted((refs / "frames").glob("ref-*.png"))[:4]]:
        if path.is_file():
            out.append(_image(path))
    return out


def t_style_tokens(ctx: Context, a: dict[str, Any]) -> Content:
    project = _draft(ctx, a)
    try:
        tokens = styles_user.write_tokens(_data(ctx), project.name, a.get("tokens") or {})
    except ValueError as exc:
        raise ToolError(str(exc)) from None
    return text({"draft": project.name, "tokens": tokens, "next": "The sample in the draft project now "
                 "uses these tokens. snapshot or style_compare to look."})


def t_style_compare(ctx: Context, a: dict[str, Any]) -> Content:
    project = _draft(ctx, a)
    state = _wait(project, "style_compare", {"at": a.get("at")}, WAIT)
    _failed(state)
    if state.get("state") != "done":
        return text(f"style_compare is still running as job {state['id']}; try again in a minute.")
    r = state.get("result") or {}
    out = text({"times": r.get("times"), "files": r.get("files")})
    for rel in (r.get("sheets") or r.get("files") or [])[:3]:
        out.append(_image(safe_path.inside(project, str(rel))))
    return out


def t_style_save(ctx: Context, a: dict[str, Any]) -> Content:
    project = _draft(ctx, a)
    try:
        saved = styles_user.save(_data(ctx), project.name, str(a.get("name") or ""), str(a.get("summary") or ""),
                                 bool(a.get("keepVideo")))
    except ValueError as exc:
        raise ToolError(str(exc)) from None
    return text({**saved, "next": "Saved. It is in style_list now; project_create can use it."})


# ── tool table ──────────────────────────────────────────────────────────────

_P = {"project": {"type": "string", "description": "Project id from project_create"}}


def _schema(props: dict[str, Any], required: list[str]) -> dict[str, Any]:
    return {"type": "object", "properties": props, "required": required, "additionalProperties": False}


TOOLS: dict[str, tuple[str, dict[str, Any], Callable[[Context, dict[str, Any]], Content]]] = {
    "project_create": (
        "Make a new video project from a style's starter. Returns the project id.",
        _schema({"title": {"type": "string"}, "ratio": {"type": "string", "enum": list(projects.RATIOS)},
                 "style": {"type": "string", "description": "Style id from style_list"}}, ["title"]),
        t_project_create),
    "project_read": (
        "One project: project.json, brief, storyboard, mounted scenes, open notes, last check.",
        _schema(_P, ["project"]), t_project_read),
    "style_list": ("The styles available.", _schema({}, []), t_style_list),
    "style_read": ("One style: style.md rules and tokens.json values.",
                   _schema({"style": {"type": "string"}}, ["style"]), t_style_read),
    "block_list": ("The scene blocks, with their params.", _schema({}, []), t_block_list),
    "block_add": (
        "Copy a block into the project as compositions/<scene>.html and mount it at start seconds. "
        "One call makes one whole scene.",
        _schema({**_P, "block": {"type": "string"}, "scene": {"type": "string", "description": "New scene id"},
                 "start": {"type": "number"}, "duration": {"type": "number"},
                 "params": {"type": "object", "description": "Block params by id"}},
                ["project", "block", "scene", "start"]),
        t_block_add),
    "file_write": (
        "Write a whole project file (scene HTML, index.html, brief.md, storyboard.md). Runs a quick lint.",
        _schema({**_P, "path": {"type": "string"}, "text": {"type": "string"}}, ["project", "path", "text"]),
        t_file_write),
    "file_edit": (
        "Replace one passage that appears exactly once in a project file. Runs a quick lint.",
        _schema({**_P, "path": {"type": "string"}, "old": {"type": "string"}, "new": {"type": "string"}},
                ["project", "path", "old", "new"]),
        t_file_edit),
    "file_read": ("Read a project text file.", _schema({**_P, "path": {"type": "string"}}, ["project", "path"]),
                  t_file_read),
    "check": ("Run hyperframes check (lint, runtime, layout, contrast, craft). Returns findings as lines.",
              _schema(_P, ["project"]), t_check),
    "snapshot": (
        "PNG stills of the video at the given seconds (up to 8), returned as images to look at.",
        _schema({**_P, "at": {"type": "array", "items": {"type": "number"}}}, ["project"]), t_snapshot),
    "render_start": (
        "Render the video to MP4 in the background. Waits up to `wait` seconds (max 100), then returns the job.",
        _schema({**_P, "quality": {"type": "string", "enum": ["draft", "looks", "delivery"]},
                 "wait": {"type": "number"}}, ["project"]),
        t_render_start),
    "render_status": (
        "A render job's state; waits up to `wait` seconds (default 60) for it to finish.",
        _schema({**_P, "job": {"type": "string"}, "wait": {"type": "number"}}, ["project", "job"]),
        t_render_status),
    "notes_open": ("The user's open notes on the video.", _schema(_P, ["project"]), t_notes_open),
    "note_done": ("Mark a note done with a one-line reply.",
                  _schema({**_P, "id": {"type": "string"}, "reply": {"type": "string"}}, ["project", "id", "reply"]),
                  t_note_done),
    "style_draft": (
        "Start a style draft (a scratch project for the sample) from a style, optionally with a local video file.",
        _schema({"from": {"type": "string", "description": "Style id to start from (Duplicate)"},
                 "title": {"type": "string"},
                 "video": {"type": "string", "description": "Absolute path of the user's own video file"}}, []),
        t_style_draft),
    "style_analyze": (
        "Measure the draft's reference video (no model): cuts, shot lengths, colours by area, look, moves, "
        "beats, loudness, speech pace. Returns the numbers and stills.",
        _schema({"draft": {"type": "string"}, "again": {"type": "boolean"}}, ["draft"]), t_style_analyze),
    "style_tokens": (
        "Change the draft's tokens.json (send only the values to change). Checked against the style format; "
        "the sample updates live.",
        _schema({"draft": {"type": "string"}, "tokens": {"type": "object"}}, ["draft", "tokens"]),
        t_style_tokens),
    "style_compare": (
        "Stills of the draft's sample next to the original video at the same seconds (snapshot --against).",
        _schema({"draft": {"type": "string"}, "at": {"type": "array", "items": {"type": "number"}}}, ["draft"]),
        t_style_compare),
    "style_save": (
        "Save the draft as a new style. Name it by its look, never after a creator, channel or brand. "
        "Drops the video unless keepVideo.",
        _schema({"draft": {"type": "string"}, "name": {"type": "string"}, "summary": {"type": "string"},
                 "keepVideo": {"type": "boolean"}}, ["draft", "name"]),
        t_style_save),
    "voice_list": (
        "The narration voices of the provider set in Settings (or `provider`), and the default.",
        _schema({**_P, "provider": {"type": "string", "enum": ["local", "elevenlabs"]}}, ["project"]),
        _voice("voices", ("provider",))),
    "narrate": (
        "Voice ONE scene's narration with the provider set in Settings. Saves audio/narration/<scene> "
        "and <scene>.words.json (word timings and caption cues). Re-voicing a changed line costs one scene. "
        "Before narrating a whole video, tell the user the total character count.",
        _schema({**_P, "scene": {"type": "string"}, "text": {"type": "string"},
                 "voice": {"type": "string", "description": "Voice id from voice_list; default from Settings"}},
                ["project", "scene", "text"]),
        _voice("narrate", ("scene", "text", "voice"))),
    "music_pick": (
        "Pick a music track from the library or the user's music folder, copy it into audio/music/, "
        "mark its beats. Returns an <audio> clip tag to mount.",
        _schema({**_P, "mood": {"type": "string"}, "tempo": {"type": "string", "enum": ["slow", "medium", "fast"]},
                 "length": {"type": "number", "description": "Seconds"}}, ["project", "mood"]),
        _voice("music_pick", ("mood", "tempo", "length"))),
    "music_make": (
        "Make a music track with ElevenLabs. Spends credits: ask the user first, then pass confirmed: true.",
        _schema({**_P, "prompt": {"type": "string"}, "length": {"type": "number"},
                 "confirmed": {"type": "boolean"}}, ["project", "prompt", "confirmed"]),
        _voice("music_make", ("prompt", "length", "confirmed"))),
    "sfx_make": (
        "A sound effect: ElevenLabs when on in Settings, else the bundled sound set. Saves audio/sfx/.",
        _schema({**_P, "prompt": {"type": "string"}, "length": {"type": "number"}}, ["project", "prompt"]),
        _voice("sfx_make", ("prompt", "length"))),
}


# ── JSON-RPC over stdio ─────────────────────────────────────────────────────


def handle(ctx: Context, msg: dict[str, Any]) -> dict[str, Any] | None:
    """One JSON-RPC message in, its response out (``None`` for a notification)."""
    method, mid = msg.get("method"), msg.get("id")
    if mid is None:
        return None
    if method == "initialize":
        params = msg.get("params") or {}
        result: dict[str, Any] = {
            "protocolVersion": params.get("protocolVersion") or PROTOCOL_VERSION,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
        }
    elif method == "ping":
        result = {}
    elif method == "tools/list":
        result = {"tools": [{"name": n, "description": d, "inputSchema": s} for n, (d, s, _) in TOOLS.items()]}
    elif method == "tools/call":
        params = msg.get("params") or {}
        name, args = params.get("name"), params.get("arguments") or {}
        if name not in TOOLS or not isinstance(args, dict):
            return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32602, "message": f"Unknown tool {name!r}"}}
        try:
            result = {"content": TOOLS[name][2](ctx, args), "isError": False}
        except ToolError as exc:
            result = {"content": text(str(exc)), "isError": True}
        except Exception as exc:  # noqa: BLE001 - a tool bug must not kill the server
            result = {"content": text(f"{name} failed ({type(exc).__name__}: {exc})"), "isError": True}
    else:
        return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"No method {method!r}"}}
    return {"jsonrpc": "2.0", "id": mid, "result": result}


def _data_arg(argv: list[str]) -> Path | None:
    if "--data" in argv:
        i = argv.index("--data")
        if i + 1 < len(argv) and argv[i + 1]:
            return Path(argv[i + 1])
    env = os.environ.get("MOTIONCUT_DATA")
    return Path(env) if env else None


def main(argv: list[str] | None = None) -> int:
    ctx = Context(_data_arg(sys.argv[1:] if argv is None else argv))
    stdin = sys.stdin.buffer if hasattr(sys.stdin, "buffer") else sys.stdin
    for raw in stdin:
        line = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else raw
        if not line.strip():
            continue
        try:
            msg = json.loads(line)
        except ValueError:
            reply: dict[str, Any] | None = {"jsonrpc": "2.0", "id": None,
                                             "error": {"code": -32700, "message": "Parse error"}}
        else:
            reply = handle(ctx, msg) if isinstance(msg, dict) else None
        if reply is not None:
            sys.stdout.write(json.dumps(reply, ensure_ascii=False) + "\n")
            sys.stdout.flush()
    return 0


if __name__ == "__main__":
    sys.exit(main())
