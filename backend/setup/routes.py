"""Handlers for ``/setup/*`` (spec 01). Listed in ``backend/routes.py`` ``ENGINE_ROUTES``."""

from __future__ import annotations

import asyncio
from typing import Any

from aiohttp import web

from .. import _host
from . import rows


def _row(request: Any) -> str | None:
    row = request.match_info.get("row", "")
    return row if row in rows.INSTALLABLE else None


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


async def status(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    _host.bind(ctx)
    body = await asyncio.to_thread(rows.status)
    for row in body["rows"]:
        row["message"] = _host.scrub(row["message"])
    body["test"]["message"] = _host.scrub(body["test"]["message"])
    return web.json_response(body)


def _start(ctx: Any, row: str) -> web.Response:
    job = getattr(ctx, "job", None)
    start = getattr(job, "start", None)
    if not callable(start):
        return _refuse("This Kiro Crew has no job runner for apps; update Kiro Crew", 503, "no_job_runner")
    if rows.live(row).state == "installing":
        return web.json_response({"row": row, "state": "installing"}, status=202)
    rows._set(row, state="installing", progress=0.0, message="Queued")
    try:
        run_id = start(rows.kind_for(row), dedupe_key=row)
    except Exception as exc:  # noqa: BLE001 - an unknown kind or a closed runner
        rows._set(row, state="failed", message="The job runner refused this")
        return _refuse(f"The job runner refused this ({type(exc).__name__})", 503, "job_refused")
    rows._set(row, run_id=str(run_id))
    _host.audit(f"setup_{row}", "started", resources=row)
    return web.json_response({"row": row, "state": "installing", "runId": run_id}, status=202)


async def install(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "setup_install")) is not None:
        return denied
    row = _row(request)
    if row is None:
        return _refuse("No such setup row", 404, "unknown_row")
    return _start(ctx, row)


async def cancel(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "setup_cancel")) is not None:
        return denied
    row = request.match_info.get("row", "")
    if row not in (*rows.INSTALLABLE, rows.TEST):
        return _refuse("No such setup row", 404, "unknown_row")
    stopped = await asyncio.to_thread(rows.cancel, row)
    _host.audit(f"setup_{row}", "cancelled", resources=row)
    return web.json_response({"row": row, "stopped": stopped})


async def use_system_ffmpeg(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "setup_use_system_ffmpeg")) is not None:
        return denied
    if not await asyncio.to_thread(rows.use_system_ffmpeg):
        return _refuse("No system FFmpeg with libx264 was found", 409, "no_system_ffmpeg")
    _host.audit("setup_ffmpeg", "use_system")
    return web.json_response({"row": "ffmpeg", "state": "ready"})


async def test_render(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "setup_test_render")) is not None:
        return denied
    rows._set(rows.TEST, output="")
    response = _start(ctx, rows.TEST)
    if response.status != 202:
        return response
    out = await asyncio.to_thread(rows.output_path)
    return web.json_response({"row": rows.TEST, "state": "installing", "output": str(out)}, status=202)


ROUTES = (
    ("GET", "/setup/status", status),
    ("POST", "/setup/ffmpeg/use-system", use_system_ffmpeg),
    ("POST", "/setup/test-render", test_render),
    ("POST", "/setup/{row}/install", install),
    ("POST", "/setup/{row}/cancel", cancel),
)
