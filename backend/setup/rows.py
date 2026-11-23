"""Setup card rows: what each row reads, the job kinds that install them, the test render.

Row progress lives in memory here (``ctx.job`` records only the terminal state);
choices that must survive a restart (system FFmpeg, the browser path) live in
``<app data>/setup.json``. The row shape is documented in the spec's design.md.
"""

from __future__ import annotations

import json
import shutil
import threading
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Callable

from .. import _host, engine_pins, hf_runner, paths, procs
from . import browser, engine, ffmpeg, node

INSTALLABLE = ("engine", "ffmpeg", "browser")
TEST = "test"


@dataclass
class Live:
    """In-flight state of one row: set by its job, read by ``setup/status``."""

    state: str = ""  # "" (read from disk), "installing", "failed", "cancelled"
    progress: float = 0.0
    message: str = ""
    run_id: str = ""
    output: str = ""


_live: dict[str, Live] = {}
_lock = threading.Lock()


def live(row: str) -> Live:
    with _lock:
        return _live.setdefault(row, Live())


def _set(row: str, **changes: Any) -> None:
    with _lock:
        item = _live.setdefault(row, Live())
        for key, value in changes.items():
            setattr(item, key, value)


# ── saved choices ───────────────────────────────────────────────────────────


def settings() -> dict[str, Any]:
    try:
        value = json.loads(paths.setup_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return value if isinstance(value, dict) else {}


def save(**changes: Any) -> None:
    data = {**settings(), **changes}
    target = paths.setup_file()
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(target.name + ".tmp")
    tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    procs.replace(tmp, target)


def ffmpeg_tools() -> dict[str, Path] | None:
    chosen = settings().get("ffmpeg")
    if isinstance(chosen, dict) and chosen.get("source") == "system":
        tools = {k: Path(str(chosen.get(k, ""))) for k in ffmpeg.TOOLS}
        return tools if all(p.is_file() for p in tools.values()) else None
    return ffmpeg.tool_paths() if ffmpeg.installed() else None


def browser_path() -> Path | None:
    saved = settings().get("browser")
    if isinstance(saved, str) and saved and Path(saved).is_file():
        return Path(saved)
    return browser.find_system()


def tools() -> hf_runner.Tools:
    """Every tool a run needs; :class:`hf_runner.Refusal` names the first missing one."""
    found, message = node.find()
    if found is None:
        raise hf_runner.Refusal(message)
    ff = ffmpeg_tools() or {}
    return hf_runner.Tools(
        node=found.path, ffmpeg=ff.get("ffmpeg"), ffprobe=ff.get("ffprobe"), browser=browser_path()
    )


# ── status ──────────────────────────────────────────────────────────────────


@dataclass
class Row:
    id: str
    label: str
    state: str  # missing | installing | ready | failed | cancelled | optional
    version: str = ""
    size_mb: int = 0
    message: str = ""
    progress: float = 0.0
    optional: bool = False
    actions: list[str] = field(default_factory=list)


def _overlay(row: Row) -> Row:
    item = live(row.id)
    if item.state == "installing":
        row.state, row.progress, row.message = "installing", item.progress, item.message
        row.actions = ["cancel"]
    elif item.state in {"failed", "cancelled"} and row.state != "ready":
        row.state, row.message = item.state, item.message
        row.actions = ["retry"]
    return row


def status() -> dict[str, Any]:
    """Every row of the setup card, plus the ready line. BLOCKING (probes the disk)."""
    pin = engine_pins.FFMPEG.get(_target() or "", None)
    eng = engine.installed_version()
    rows = [
        Row("engine", "Video engine", "ready" if eng else "missing", eng or engine_pins.HYPERFRAMES_VERSION,
            size_mb=60, actions=[] if eng else ["install"]),
    ]
    ff = ffmpeg_tools()
    source = (settings().get("ffmpeg") or {}).get("source", "app") if ff else ""
    ff_row = Row("ffmpeg", "FFmpeg", "ready" if ff else "missing",
                 ("system" if source == "system" else pin.version if pin else ""),
                 size_mb=sum(a.size_mb for a in pin.assets) if pin else 0,
                 actions=[] if ff else ["install"])
    if not ff:
        if pin is None:
            ff_row.message = "Motioncut has no FFmpeg build for this computer"
            ff_row.actions = []
        elif _system_ffmpeg() is not None:
            ff_row.actions.insert(0, "use-system")
            ff_row.message = "A system FFmpeg with libx264 was found"
    rows.append(ff_row)
    br = browser_path()
    rows.append(Row("browser", "Browser", "ready" if br else "missing",
                    message=br.name if br else "No Chrome or Chromium found",
                    size_mb=0 if br else 150, actions=[] if br else ["install"]))
    found, node_msg = node.find()
    rows.append(Row("node", "Node", "ready" if found else "missing",
                    found.version if found else "", message=node_msg))
    # shortcut: the optional rows belong to spec 04; shown so the card has every row.
    rows += [
        Row("voice", "Voice and music", "optional", optional=True, message="Narration, music and sound effects. Add your ElevenLabs key in Settings."),
        Row("local-voices", "Local voices", "optional", optional=True, message="Coming soon"),
        Row("captions", "Captions", "optional", optional=True, message="Coming soon"),
    ]
    rows = [_overlay(r) for r in rows]
    ready = all(r.state == "ready" for r in rows if r.id in {"engine", "ffmpeg", "browser", "node"})
    test = live(TEST)
    return {
        "ready": ready,
        "readyLine": f"Ready · HyperFrames {eng} · FFmpeg {ff_row.version}" if ready else "",
        "rows": [asdict(r) for r in rows],
        "test": {"state": test.state or "idle", "progress": test.progress,
                 "message": test.message, "output": test.output},
    }


_system: dict[str, Any] = {}


def _system_ffmpeg() -> dict[str, Path] | None:
    """The system FFmpeg probe, once per gateway run (it spawns a process)."""
    if "tools" not in _system:
        _system["tools"] = ffmpeg.system_ffmpeg()
    found: dict[str, Path] | None = _system["tools"]
    return found


def use_system_ffmpeg() -> bool:
    found = _system_ffmpeg()
    if found is None:
        return False
    save(ffmpeg={"source": "system", **{k: str(v) for k, v in found.items()}})
    return True


def _target() -> str | None:
    try:
        return engine_pins.target()
    except ValueError:
        return None


# ── job runners (called by ctx.job on a worker thread) ──────────────────────


def _job(row: str, work: Callable[[], str]) -> Callable[[Any], None]:
    def runner(handle: Any) -> None:
        _set(row, state="installing", progress=0.0, message="Starting",
             run_id=str(getattr(handle, "run_id", "")))
        try:
            message = work()
        except procs.Cancelled:
            _set(row, state="cancelled", message="Stopped")
            raise
        except hf_runner.Refusal as exc:
            _set(row, state="failed", message=str(exc))
            raise
        except _host.SandboxUnavailableError as exc:
            _set(row, state="failed", message=str(exc))
            raise
        except Exception as exc:
            _set(row, state="failed", message=f"Something went wrong ({type(exc).__name__})")
            raise
        _set(row, state="" if row != TEST else "done", progress=1.0, message=message)
        checkpoint = getattr(handle, "checkpoint", None)
        if callable(checkpoint):
            checkpoint()

    return runner


def _progress(row: str, label: str) -> Callable[[float], None]:
    return lambda pct: _set(row, progress=pct, message=f"{label} {int(pct * 100)}%")


def _install_engine() -> str:
    found, message = node.find()
    if found is None:
        raise hf_runner.Refusal(message)
    _set("engine", message="Installing HyperFrames", progress=0.1)
    return f"HyperFrames {engine.install('engine', found.path)}"


def _install_ffmpeg() -> str:
    version = ffmpeg.install(_progress("ffmpeg", "Downloading"), lambda: live("ffmpeg").state == "cancelled")
    save(ffmpeg={"source": "app"})
    return f"FFmpeg {version}"


def _install_browser() -> str:
    _set("browser", message="Finding or downloading Chrome", progress=0.1)
    path = browser.ensure("browser", tools())
    save(browser=str(path))
    return path.name


def output_path() -> Path:
    return paths.data() / "test-render.mp4"


def _test_render() -> str:
    t = tools()
    missing = [n for n, v in (("FFmpeg", t.ffmpeg), ("Browser", t.browser)) if v is None]
    if missing:
        raise hf_runner.Refusal(f"Set up {' and '.join(missing)} first")
    work = paths.runs_dir() / "test-project"
    procs.delete(work)
    shutil.copytree(paths.sample_dir(), work)
    out = output_path()
    tmp = out.with_name(".test-render.part.mp4")
    procs.delete(tmp)
    hf_runner.run(
        t,
        ["render", str(work), "-o", str(tmp), "--format", "mp4", "--refuse-outside-files"],
        key=TEST,
        cwd=work,
        on_progress=_progress(TEST, "Rendering"),
        timeout=600,
        chrome=True,
    )
    if not tmp.is_file():
        raise hf_runner.Refusal("HyperFrames finished but wrote no video")
    procs.replace(tmp, out)
    procs.delete(work)
    _set(TEST, output=str(out))
    return "Test video rendered"


KINDS: dict[str, tuple[Callable[[Any], None], bool]] = {
    "setup.engine": (_job("engine", _install_engine), True),
    "setup.ffmpeg": (_job("ffmpeg", _install_ffmpeg), True),
    "setup.browser": (_job("browser", _install_browser), True),
    "setup.test_render": (_job(TEST, _test_render), True),
}


def kind_for(row: str) -> str:
    return "setup.test_render" if row == TEST else f"setup.{row}"


def cancel(row: str) -> bool:
    _set(row, state="cancelled", message="Stopped")
    stopped = procs.cancel(row)
    job = getattr(_host.bound(), "job", None)
    run_id = live(row).run_id
    cancel_run = getattr(job, "cancel", None)
    if run_id and callable(cancel_run):
        stopped = bool(cancel_run(run_id)) or stopped
    return stopped
