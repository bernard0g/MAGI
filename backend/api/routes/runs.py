"""API route: /api/runs — run detail and recent history."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.run import RunDetail, RunSummary
from schemas.agent import AgentOutput
from schemas.arbiter import ArbiterOutput, AgentScore
from persistence import runs as run_store

router = APIRouter(prefix="/api/runs", tags=["runs"])


def _build_run_detail(run) -> RunDetail:
    """Convert ORM Run (with loaded relations) to RunDetail schema."""
    agents = [
        AgentOutput(
            agent=ar.agent,
            answer=ar.answer,
            confidence=ar.confidence,
            reasoning_summary=ar.reasoning_summary,
            risk_flags=ar.risk_flags or [],
            suggested_action=ar.suggested_action,
            error=ar.error,
            duration_ms=ar.duration_ms,
        )
        for ar in run.agent_results
    ]

    ab = run.arbiter_result
    arbiter = ArbiterOutput(
        final_answer=ab.final_answer,
        decision_mode=ab.decision_mode,
        winner=ab.winner,
        explanation=ab.explanation,
        agent_scores={
            k: AgentScore(**v) for k, v in (ab.agent_scores or {}).items()
        },
    ) if ab else ArbiterOutput(
        final_answer="[unavailable]",
        decision_mode="merged",
        winner="merged",
        explanation="Arbiter result not recorded.",
        agent_scores={},
    )

    return RunDetail(
        id=run.id,
        conversation_id=run.conversation_id,
        prompt=run.prompt,
        routing_mode=run.routing_mode,
        agents=agents,
        arbiter=arbiter,
        duration_ms=run.duration_ms,
        created_at=run.created_at,
    )


@router.get("/recent", response_model=list[RunSummary])
async def list_recent_runs(
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> list[RunSummary]:
    runs = await run_store.list_recent_runs(db, limit=limit, offset=offset)
    return [RunSummary.model_validate(r) for r in runs]


@router.get("/{run_id}", response_model=RunDetail)
async def get_run(run_id: str, db: AsyncSession = Depends(get_db)) -> RunDetail:
    run = await run_store.get_run_detail(db, run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Run not found")
    return _build_run_detail(run)
