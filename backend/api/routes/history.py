"""GET /api/history — backward-compat endpoint backed by DB runs."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from persistence import runs as run_store

router = APIRouter(prefix="/api/history", tags=["history"])


class HistoryEntry(BaseModel):
    run_id: str
    prompt: str
    decision_mode: str
    winner: str
    duration_ms: int
    timestamp: str


class HistoryResponse(BaseModel):
    runs: list[HistoryEntry]


@router.get("", response_model=HistoryResponse)
async def get_history(
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
) -> HistoryResponse:
    """Backward-compatible history endpoint — now reads from PostgreSQL."""
    recent = await run_store.list_recent_runs(db, limit=limit)
    return HistoryResponse(
        runs=[
            HistoryEntry(
                run_id=r.id,
                prompt=r.prompt[:200],
                decision_mode=r.decision_mode,
                winner=r.winner,
                duration_ms=r.duration_ms,
                timestamp=r.created_at.isoformat() if r.created_at else "",
            )
            for r in recent
        ]
    )
