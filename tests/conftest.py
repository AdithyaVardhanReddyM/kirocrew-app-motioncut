"""Test session setup: the app root on ``sys.path`` and a fake gateway context."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

TESTS = Path(__file__).resolve().parent
APP_ROOT = TESTS.parent
for entry in (str(APP_ROOT), str(TESTS)):
    if entry not in sys.path:
        sys.path.insert(0, entry)

from fakehost import FakeCtx  # noqa: E402


@pytest.fixture
def ctx(tmp_path: Path) -> FakeCtx:
    return FakeCtx(data_dir=tmp_path / "data")


@pytest.fixture
def app_root() -> Path:
    return APP_ROOT


@pytest.fixture(autouse=True)
def _forget_memory_key() -> None:
    """A key held in memory (below App Kit level 10) must not leak from one test to the next."""
    from backend import secrets_store

    secrets_store.delete_memory_for_tests()
