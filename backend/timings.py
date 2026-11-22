"""Word timings (spec 04 req 3.2, 4.1).

The word shape is HyperFrames' own transcript shape, so the captions blocks and
``transcribe`` output read the same: ``[{"id": "w0", "text", "start", "end"}]``.
"""

from __future__ import annotations

from typing import Any

Word = dict[str, Any]


def words_from_chars(chars: list[str], starts: list[float], ends: list[float]) -> list[Word]:
    """ElevenLabs' character alignment to words. Whitespace splits words."""
    words: list[Word] = []
    text, start, end = "", 0.0, 0.0
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if text:
                words.append({"id": f"w{len(words)}", "text": text, "start": round(start, 3), "end": round(end, 3)})
            text = ""
            continue
        if not text:
            start = float(s)
        text += ch
        end = float(e)
    if text:
        words.append({"id": f"w{len(words)}", "text": text, "start": round(start, 3), "end": round(end, 3)})
    return words


def normalize(raw: Any) -> list[Word]:
    """A transcript (list of words, or ``{"words": [...]}``) in the word shape; bad rows dropped."""
    items = raw.get("words") if isinstance(raw, dict) else raw
    out: list[Word] = []
    for w in items if isinstance(items, list) else []:
        if not isinstance(w, dict):
            continue
        try:
            word = {"text": str(w.get("text") or w.get("word") or "").strip(),
                    "start": round(float(w["start"]), 3), "end": round(float(w["end"]), 3)}
        except (KeyError, TypeError, ValueError):
            continue
        if word["text"]:
            out.append({"id": f"w{len(out)}", **word})
    return out


def cues(words: list[Word], max_words: int = 4, max_gap: float = 0.6) -> list[dict[str, Any]]:
    """Group words into short caption lines: at most *max_words*, broken at pauses and sentence ends."""
    lines: list[dict[str, Any]] = []
    cur: list[Word] = []
    for w in words:
        if cur and (len(cur) >= max_words or w["start"] - cur[-1]["end"] > max_gap
                    or cur[-1]["text"][-1:] in ".!?"):
            lines.append({"text": " ".join(x["text"] for x in cur), "start": cur[0]["start"], "end": cur[-1]["end"]})
            cur = []
        cur.append(w)
    if cur:
        lines.append({"text": " ".join(x["text"] for x in cur), "start": cur[0]["start"], "end": cur[-1]["end"]})
    return lines
