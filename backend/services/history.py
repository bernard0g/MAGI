"""In-memory history store (Phase 1). Replace with SQLite/Postgres in Phase 2."""
from __future__ import annotations

from collections import deque
from datetime import datetime, timezone
from typing import Any

_MAX_ENTRIES = 100
_history: deque[dict[str, Any]] = deque(maxlen=_MAX_ENTRIES)


def record(run_id: str, prompt: str, decision_mode: str, winner: str, duration_ms: int) -> None:
    _history.appendleft(
        {
            "run_id": run_id,
            "prompt": prompt[:200],  # truncate for storage
            "decision_mode": decision_mode,
            "winner": winner,
            "duration_ms": duration_ms,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


def get_all() -> list[dict[str, Any]]:
    return list(_history)
