"""Handlers for ``/projects`` and project jobs (spec 02). Listed in ``routes.py`` ``PROJECT_ROUTES``.

The page and the agents never talk directly: both read and write the same project
files. Contract for spec 00's Home screen (all JSON):

| Route | Body / answer |
| --- | --- |
| ``GET /projects`` | ``{projects: [card]}``; card = id, title, ratio, style, duration, status, lastRender, poster, chat, updatedAt |
| ``POST /projects`` | ``{title, ratio?, style?}`` -> ``{project}`` (owner) |
| ``GET /projects/{project_id}`` | ``project_read``'s answer |
| ``DELETE /projects/{project_id}`` | ``{deleted, bin, days}`` (owner); 409 ``busy`` while a job runs. Moved to ``deleted-projects/``, cleared after ``days`` |
| ``GET /projects/by-chat/{slot_key}`` | ``{project: <project_read answer> or null}``, newest match (spec 07 Video tab) |
| ``PUT /projects/{project_id}/chat`` | ``{slotKey, agent?}`` -> ``{project}`` (owner); Home stores the ``createChat`` key |
| ``GET /projects/{project_id}/changed`` | ``{changed: n}``; poll while visible, reload the preview when it moves |
| ``GET /projects/{project_id}/jobs`` | ``{jobs: [state]}`` newest first |
| ``GET /projects/{project_id}/jobs/{job_id}`` | one job state |
| ``POST /projects/{project_id}/jobs/{job_id}/cancel`` | ``{cancelled: true}``; ``{cancelled: false, finished: true}`` when already over; 404 ``no_job`` (owner) |
"""

from __future__ import annotations

import asyncio
from typing import Any

from aiohttp import web

from . import _host, job_files, paths, projects, safe_path


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


def _project(request: Any) -> Any:
    return safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))


async def _body(request: Any) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001 - any bad body is the same refusal
        return {}
    return data if isinstance(data, dict) else {}


async def list_projects(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    _host.bind(ctx)
    cards = await asyncio.to_thread(projects.list_all, paths.projects_dir())
    for c in cards:
        c["title"] = _host.scrub(str(c["title"]))
    return web.json_response({"projects": cards})


async def create_project(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "project_create")) is not None:
        return denied
    body = await _body(request)
    try:
        data = await asyncio.to_thread(
            projects.create, paths.projects_dir(), str(body.get("title", "")),
            str(body.get("ratio") or "16:9"), str(body.get("style") or ""),
        )
    except (ValueError, safe_path.PathRefused) as exc:
        return _refuse(str(exc), 400, "bad_project")
    _host.audit("project_create", "ok", resources=data["id"])
    return web.json_response({"project": data}, status=201)


async def read_project(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    try:
        data = await asyncio.to_thread(projects.read, paths.projects_dir(), request.match_info.get("project_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    for key in ("brief", "storyboard"):
        data[key] = _host.scrub(data[key])
    data.pop("path", None)
    return web.json_response(data)


async def delete_project(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "project_delete")) is not None:
        return denied
    project_id = request.match_info.get("project_id", "")
    try:
        data = await asyncio.to_thread(projects.remove, paths.projects_dir(), project_id)
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    except RuntimeError as exc:
        return _refuse(str(exc), 409, "busy")
    _host.audit("project_delete", "ok", resources=data["deleted"])
    return web.json_response(data)


async def project_by_chat(request: Any, ctx: Any) -> web.Response:
    """Spec 07 Video tab: ``{project: <project_read answer> | null}`` for one chat."""
    _host.bind(ctx)
    try:
        data = await asyncio.to_thread(
            projects.by_chat, paths.projects_dir(), request.match_info.get("slot_key", ""))
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_chat")
    if data is not None:
        for key in ("brief", "storyboard"):
            data[key] = _host.scrub(data[key])
        data["project"]["title"] = _host.scrub(str(data["project"].get("title", "")))
        data.pop("path", None)
    return web.json_response({"project": data})


async def set_chat(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "project_chat")) is not None:
        return denied
    body = await _body(request)
    try:
        data = await asyncio.to_thread(
            projects.set_chat, paths.projects_dir(), request.match_info.get("project_id", ""),
            body.get("slotKey", ""), str(body.get("agent") or ""),
        )
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_chat")
    _host.audit("project_chat", "ok", resources=data["id"])
    return web.json_response({"project": data})


async def changed(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    try:
        project = _project(request)
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    return web.json_response({"changed": projects.changed(project)})


async def list_jobs(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    try:
        project = _project(request)
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    jobs = await asyncio.to_thread(job_files.list_jobs, project)
    for j in jobs:
        j["message"] = _host.scrub(str(j.get("message") or ""))
    return web.json_response({"jobs": jobs})


async def read_job(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    try:
        project = _project(request)
        state = job_files.read(project, request.match_info.get("job_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_job")
    if state.get("state") == "unknown":
        return _refuse("No such job", 404, "no_job")
    state["message"] = _host.scrub(str(state.get("message") or ""))
    return web.json_response(state)


async def cancel_job(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "job_cancel")) is not None:
        return denied
    try:
        project = _project(request)
        job_id = request.match_info.get("job_id", "")
        outcome = job_files.cancel(project, job_id)
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_job")
    if outcome == job_files.CANCEL_UNKNOWN:
        return _refuse("No such job", 404, "no_job")
    if outcome == job_files.CANCEL_FINISHED:
        # Already over: nothing to stop, and the page just refreshes its list.
        return web.json_response({"cancelled": False, "finished": True})
    _host.audit("job_cancel", "ok", resources=f"{project.name}/{job_id}")
    return web.json_response({"cancelled": True})


ROUTES = (
    # Spec 07. Listed before /projects/{project_id}/... because "by-chat" is a valid project id.
    ("GET", "/projects/by-chat/{slot_key}", project_by_chat),
    ("GET", "/projects", list_projects),
    ("POST", "/projects", create_project),
    ("GET", "/projects/{project_id}", read_project),
    ("DELETE", "/projects/{project_id}", delete_project),
    ("PUT", "/projects/{project_id}/chat", set_chat),
    ("GET", "/projects/{project_id}/changed", changed),
    ("GET", "/projects/{project_id}/jobs", list_jobs),
    ("GET", "/projects/{project_id}/jobs/{job_id}", read_job),
    ("POST", "/projects/{project_id}/jobs/{job_id}/cancel", cancel_job),
)
