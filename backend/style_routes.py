"""Handlers for the Home screen's style gallery (spec 05). Listed in ``routes.py``
``STYLE_ROUTES``.

``GET /styles`` lists every style (built-ins first, then saved ones) with the URLs of
its 5 s gallery loop and poster frame when the style has them. The two file routes
serve those files from the style's own folder and nothing else.
"""

from __future__ import annotations

from typing import Any

from aiohttp import web

from . import _host, paths, styles, styles_user

API_BASE = "/api/apps/motioncut"
#: Gallery art key per built-in style, shown while a sample has not loaded (``ui/src/art``).
ART = {"moodboard": "board", "product-walkthrough": "ui", "data-story": "bars", "paper-trail": "paper"}
FILES = {"sample.mp4": "video/mp4", "thumb.png": "image/png"}


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


def _bind(ctx: Any) -> None:
    _host.bind(ctx)
    styles_user.use_data(paths.data())


def summaries() -> list[dict[str, Any]]:
    """What a style tile needs: id, name, source, sample and poster URLs, art key or (saved styles) colours."""
    out = []
    for s in styles.list_styles(paths.APP_ROOT):
        folder = styles.folder(paths.APP_ROOT, s["id"])
        item: dict[str, Any] = {"id": s["id"], "name": _host.scrub(str(s["name"])), "builtIn": s["source"] == "built-in",
                                "source": s["source"]}
        if not item["builtIn"]:  # a saved style's tile falls back to its own colours
            try:
                pal = styles.tokens(paths.APP_ROOT, s["id"]).get("palette") or {}
            except ValueError:
                pal = {}
            item["palette"] = {k: pal[k] for k in ("bg", "surface", "text", "accent") if isinstance(pal.get(k), str)}
        if (folder / "sample.mp4").is_file():
            item["sample"] = f"{API_BASE}/styles/{s['id']}/sample.mp4"
        if (folder / "thumb.png").is_file():
            item["poster"] = f"{API_BASE}/styles/{s['id']}/thumb.png"
        if s["id"] in ART:
            item["art"] = ART[s["id"]]
        out.append(item)
    return out


async def list_all(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    """``GET /styles``: the gallery list."""
    _bind(ctx)
    return web.json_response(summaries())


async def _file(request: Any, ctx: Any, name: str) -> web.StreamResponse:
    _bind(ctx)
    try:
        folder = styles.folder(paths.APP_ROOT, str(request.match_info.get("style_id", "")))
    except ValueError as exc:
        return _refuse(str(exc), 404, "no_style")
    path = folder / name
    if name not in FILES or not path.is_file():
        return _refuse("This style has no such file", 404, "no_file")
    return web.FileResponse(path, headers={"Content-Type": FILES[name], "Cache-Control": "max-age=300"})


async def sample(request: Any, ctx: Any) -> web.StreamResponse:
    """``GET /styles/{style_id}/sample.mp4``: the style's 5 s gallery loop."""
    return await _file(request, ctx, "sample.mp4")


async def thumb(request: Any, ctx: Any) -> web.StreamResponse:
    """``GET /styles/{style_id}/thumb.png``: its poster frame."""
    return await _file(request, ctx, "thumb.png")


ROUTES = (
    ("GET", "/styles", list_all),
    ("GET", "/styles/{style_id}/sample.mp4", sample),
    ("GET", "/styles/{style_id}/thumb.png", thumb),
)
