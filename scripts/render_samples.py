"""Render each built-in style's gallery sample: styles/<id>/sample.mp4 and thumb.png.

Run by hand; the output is committed (spec 05, task 5.1):

    python3 scripts/render_samples.py [style-id ...]

For each style it builds a throwaway project from styles/<id>/sample/index.html plus
the style's starter compositions, the fonts and gsap, renders it at 1920x1080 with
HyperFrames, re-encodes to a 1280x720 H.264 loop under MAX_BYTES, grabs the poster
frame and runs FFmpeg freezedetect.

Tools come from env vars, defaulting to the phase 0 spike on the owner's Mac:
MC_NODE, MC_HF (hyperframes.mjs), MC_FFMPEG, MC_FFPROBE, MC_CHROME.
shortcut: spike paths as defaults, switch to the installed engine once spec 02 exposes it.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPIKE = Path.home() / "Developer" / "motioncut-spike"

NODE = os.environ.get("MC_NODE", str(SPIKE / ".appdata/nodebin/node"))
HF = os.environ.get("MC_HF", str(SPIKE / "engine/node_modules/hyperframes/bin/hyperframes.mjs"))
FFMPEG = os.environ.get("MC_FFMPEG", "/tmp/mc-ff/bin/ffmpeg")
FFPROBE = os.environ.get("MC_FFPROBE", "/tmp/mc-ff/bin/ffprobe")
CHROME = os.environ.get("MC_CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

MAX_BYTES = 600 * 1024
# Poster frame time (s) per style: the moment that shows the style best.
THUMB_AT = {"moodboard": 1.9, "product-walkthrough": 3.05, "data-story": 4.1, "paper-trail": 2.4}


def env(tmp: Path) -> dict[str, str]:
    home = tmp / "hfhome"
    for d in ("home", "config", "cache", "tmp"):
        (home / d).mkdir(parents=True, exist_ok=True)
    return {
        "PATH": f"{Path(NODE).parent}:/usr/bin:/bin",
        "HOME": str(home / "home"),
        "XDG_CONFIG_HOME": str(home / "config"),
        "XDG_CACHE_HOME": str(home / "cache"),
        "TMPDIR": str(home / "tmp") + "/",
        "HYPERFRAMES_NO_TELEMETRY": "1",
        "DO_NOT_TRACK": "1",
        "HYPERFRAMES_NO_UPDATE_CHECK": "1",
        "HYPERFRAMES_SKIP_SKILLS": "1",
        "PUPPETEER_SKIP_DOWNLOAD": "1",
        "HYPERFRAMES_FFMPEG_PATH": FFMPEG,
        "HYPERFRAMES_FFPROBE_PATH": FFPROBE,
        "HYPERFRAMES_BROWSER_PATH": CHROME,
        # Chrome's own sandbox cannot start inside Kiro Crew's sandbox (spike row 3).
        "HYPERFRAMES_CHROME_SANDBOX": os.environ.get("HYPERFRAMES_CHROME_SANDBOX", "0"),
    }


def build_project(sid: str, dest: Path) -> None:
    style = ROOT / "styles" / sid
    shutil.copy(style / "sample" / "index.html", dest / "index.html")
    shutil.copy(style / "starter" / "hyperframes.json", dest / "hyperframes.json")
    shutil.copytree(style / "starter" / "compositions", dest / "compositions")
    fonts = dest / "assets" / "fonts"
    fonts.mkdir(parents=True)
    shutil.copy(ROOT / "samples" / "hello" / "assets" / "gsap.min.js", dest / "assets" / "gsap.min.js")
    for f in [*(ROOT / "fonts").glob("*/*.woff2"), *(ROOT / "fonts").glob("*/*.ttf")]:
        shutil.copy(f, fonts / f.name)


def encode(raw: Path, out: Path) -> int:
    for crf in (24, 27, 30, 33, 36):
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(raw), "-vf", "scale=1280:720:flags=lanczos",
                        "-c:v", "libx264", "-preset", "slower", "-crf", str(crf), "-pix_fmt", "yuv420p",
                        "-movflags", "+faststart", "-an", str(out)], check=True)
        if out.stat().st_size <= MAX_BYTES:
            return crf
    raise SystemExit(f"{out}: still over {MAX_BYTES} bytes at crf 36")


def freezes(video: Path) -> list[str]:
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(video), "-vf", "freezedetect=n=-60dB:d=0.5,metadata=print",
                        "-an", "-f", "null", "-"], capture_output=True, text=True, check=True)
    return re.findall(r"freeze_(?:start|end|duration)=[\d.]+", r.stdout + r.stderr)


def render(sid: str) -> None:
    style = ROOT / "styles" / sid
    with tempfile.TemporaryDirectory(prefix=f"mc-sample-{sid}-") as t:
        tmp = Path(t)
        proj = tmp / "project"
        proj.mkdir()
        build_project(sid, proj)
        raw = tmp / "raw.mp4"
        subprocess.run([NODE, HF, "render", str(proj), "-o", str(raw), "--format", "mp4", "-q", "delivery",
                        "--refuse-outside-files"], env=env(tmp), check=True)
        crf = encode(raw, style / "sample.mp4")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-ss", str(THUMB_AT[sid]), "-i", str(style / "sample.mp4"),
                    "-frames:v", "1", str(style / "thumb.png")], check=True)
    f = freezes(style / "sample.mp4")
    print(f"{sid}: {(style / 'sample.mp4').stat().st_size} bytes, crf {crf}, "
          f"freezedetect(n=-60dB,d=0.5): {'none' if not f else ' '.join(f)}")


def main(argv: list[str]) -> None:
    ids = argv or sorted(THUMB_AT)
    for sid in ids:
        render(sid)


if __name__ == "__main__":
    main(sys.argv[1:])
