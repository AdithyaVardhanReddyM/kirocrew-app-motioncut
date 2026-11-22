"""Quick static lint after every ``file_write`` / ``file_edit``: no browser, under a millisecond.

It catches what would waste a whole ``check`` run. ``check`` stays the real gate.
"""

from __future__ import annotations

import json
import re

_WEB = re.compile(r"""(?:src|href)\s*=\s*["']\s*(?:https?:)?//|url\(\s*["']?\s*(?:https?:)?//""", re.I)
_JSON_ATTR = re.compile(r"(data-composition-variables|data-variable-values)='([^']*)'", re.S)
_COMP_ID = re.compile(r'data-composition-id="([^"]+)"')
_TIMELINE = re.compile(r"""window\.__timelines\[\s*(?:["']([^"']+)["']|(\w+))\s*\]""")


def lint(rel: str, text: str) -> list[str]:
    """Plain one-line findings for the file at *rel* (project-relative)."""
    found: list[str] = []
    if not rel.endswith((".html", ".htm", ".css")):
        if rel.endswith(".json"):
            try:
                json.loads(text)
            except ValueError as exc:
                found.append(f"error: {rel} is not valid JSON ({exc})")
        return found
    if _WEB.search(text):
        found.append(f"error: {rel} loads something from the web; use files in assets/ only")
    for name, value in _JSON_ATTR.findall(text):
        try:
            json.loads(value.replace("&#39;", "'").replace("&quot;", '"').replace("&amp;", "&"))
        except ValueError as exc:
            found.append(f"error: {rel} has a {name} that is not valid JSON ({exc})")
    if rel.endswith(".html"):
        if text.count("<script") != text.count("</script>"):
            found.append(f"error: {rel} has an unclosed <script>")
        ids = _COMP_ID.findall(text)
        is_scene = rel.startswith("compositions/")
        if is_scene and "<template" not in text:
            found.append(f"warning: {rel} is a scene but has no <template>")
        if is_scene and ids:
            keys = [a or b for a, b in _TIMELINE.findall(text)]
            if not keys:
                found.append(f"warning: {rel} registers no window.__timelines entry")
        if not ids:
            found.append(f"error: {rel} has no data-composition-id")
    return found
