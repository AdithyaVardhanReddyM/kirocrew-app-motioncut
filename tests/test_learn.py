"""Spec 06: palette ranking, token edits, save keeps no footage, URL refusal. No engine needed."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from backend import analysis, palette, projects, routes, styles, styles_user


def test_palette_ranks_by_area() -> None:
    raw = bytes.fromhex("ff0000") * 70 + bytes.fromhex("00ff00") * 29 + bytes.fromhex("0000ff") * 1
    ranked = palette.rank(raw)
    assert [c["hex"] for c in ranked] == ["#ff0000", "#00ff00", "#0000ff"]
    assert ranked[0]["share"] == 0.7


def test_frame_times_and_loudness() -> None:
    shots = [{"start": 0, "end": 2, "seconds": 2}, {"start": 2, "end": 2.2, "seconds": 0.2}]
    assert analysis.frame_times(shots, 2.2) == [0.3, 2.1]
    text = "Summary:\n  Integrated loudness:\n    I:         -16.2 LUFS\n  LRA:         4.1 LU\n    Peak:       -1.3 dBFS"
    assert analysis.loudness(text) == {"lufs": -16.2, "range": 4.1, "peak": -1.3}


@pytest.mark.parametrize("bad", ["https://youtu.be/x", "http://a/b.mp4", "//host/x.mp4", "file:///tmp/a.mp4"])
def test_links_are_refused(bad: str) -> None:
    with pytest.raises(ValueError, match="not a link"):
        styles_user.refuse_url(bad)


def test_draft_tokens_save_and_apply(tmp_path: Path) -> None:
    data = tmp_path / "data"
    draft = styles_user.create_draft(data, "desk-notes", "Learned style")
    did = draft["id"]
    project = data / "projects" / did
    assert projects.list_all(data / "projects") == []  # Home hides drafts

    video = tmp_path / "clip.mp4"
    video.write_bytes(b"not really a video")
    styles_user.attach_video(data, did, video)
    refs = data / "references" / did
    (refs / "frames").mkdir()
    for i in range(8):
        (refs / "frames" / f"thumb-{i + 1:02d}.png").write_bytes(b"png")
    (refs / "analysis.json").write_text(json.dumps({"derived": {"shots": 3}, "engine": "x"}), encoding="utf-8")

    with pytest.raises(ValueError, match="style format"):
        styles_user.write_tokens(data, did, {"palette": {"accent": "blue"}})
    styles_user.write_tokens(data, did, {"palette": {"accent": "#225588"}, "shape": {"radius": 4}})
    assert '"default": "#225588"' in (project / "index.html").read_text(encoding="utf-8")

    with pytest.raises(ValueError, match="creator"):
        styles_user.save(data, did, styles_user.deny_names()[0].title())
    saved = styles_user.save(data, did, "Calm Blue Notes")
    folder = data / "styles" / saved["id"]
    files = {p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()}
    assert not any(f.endswith((".mp4", ".mov", ".wav", ".m4a")) for f in files)  # no footage, no audio
    assert len([f for f in files if f.startswith("stills/")]) == styles_user.MAX_STILLS
    assert not refs.exists()  # the original is dropped
    source = json.loads((folder / "source.json").read_text(encoding="utf-8"))
    assert "clip" not in json.dumps(source)
    tokens = json.loads((folder / "tokens.json").read_text(encoding="utf-8"))
    assert tokens["source"] == "learned" and styles_user.check_tokens(tokens) == []

    styles_user.use_data(data)
    try:
        assert saved["id"] in {s["id"] for s in styles.list_styles(projects.app_root())}
        made = projects.create(data / "projects", "Uses it", "16:9", saved["id"])
        assert made["style"] == saved["id"]
    finally:
        styles.USER_DIR.clear()


def test_learn_routes_are_registered(ctx) -> None:
    paths = {(r.method, r.path) for r in routes.register_routes(ctx)}
    assert ("POST", "/styles/learn") in paths
    assert ("PUT", "/styles/learn/{draft_id}/tokens") in paths
