"""Persistence layer: Run CRUD — saves complete run with agent outputs and arbiter result."""
from __future__ import annotations

import uuid
from typing import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from models.run import Run
from models.agent_result import AgentResult
from models.arbiter_result import ArbiterResult
from schemas.agent import AgentOutput
from schemas.arbiter import ArbiterOutput


async def save_run(
    db: AsyncSession,
    run_id: str,
    prompt: str,
    routing_mode: str,
    agents: list[AgentOutput],
    arbiter: ArbiterOutput,
    duration_ms: int,
    conversation_id: str | None = None,
) -> Run:
    """Persist a full run with all agent outputs and the arbiter result."""
    run = Run(
        id=run_id,
        conversation_id=conversation_id,
        prompt=prompt,
        routing_mode=routing_mode,
        decision_mode=arbiter.decision_mode,
        winner=arbiter.winner,
        duration_ms=duration_ms,
    )
    db.add(run)

    for agent_out in agents:
        agent_row = AgentResult(
            id=str(uuid.uuid4()),
            run_id=run_id,
            agent=agent_out.agent,
            answer=agent_out.answer,
            confidence=agent_out.confidence,
            reasoning_summary=agent_out.reasoning_summary,
            risk_flags=agent_out.risk_flags,
            suggested_action=agent_out.suggested_action,
            error=agent_out.error,
            duration_ms=agent_out.duration_ms,
        )
        db.add(agent_row)

    arbiter_row = ArbiterResult(
        id=str(uuid.uuid4()),
        run_id=run_id,
        final_answer=arbiter.final_answer,
        decision_mode=arbiter.decision_mode,
        winner=arbiter.winner,
        explanation=arbiter.explanation,
        agent_scores={k: v.model_dump() for k, v in arbiter.agent_scores.items()},
    )
    db.add(arbiter_row)

    await db.flush()
    return run


async def get_run_detail(db: AsyncSession, run_id: str) -> Run | None:
    """Load a run with all related agent outputs and arbiter result."""
    result = await db.execute(
        select(Run)
        .where(Run.id == run_id)
        .options(
            selectinload(Run.agent_results),
            selectinload(Run.arbiter_result),
        )
    )
    return result.scalar_one_or_none()


async def list_runs_for_conversation(
    db: AsyncSession,
    conversation_id: str,
    limit: int = 20,
    offset: int = 0,
) -> Sequence[Run]:
    result = await db.execute(
        select(Run)
        .where(Run.conversation_id == conversation_id)
        .order_by(Run.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()


async def list_recent_runs(
    db: AsyncSession,
    limit: int = 50,
    offset: int = 0,
) -> Sequence[Run]:
    """List recent runs regardless of conversation (replaces in-memory history)."""
    result = await db.execute(
        select(Run)
        .order_by(Run.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()


async def get_context_runs(
    db: AsyncSession,
    conversation_id: str,
    limit: int = 4,
) -> Sequence[Run]:
    """
    Fetch the last `limit` runs for a conversation in chronological order
    (oldest → newest), with arbiter_result eagerly loaded.

    Used exclusively for context accumulation — do not use for display.
    """
    # Subquery: pick the N most recent run IDs for this conversation
    subq = (
        select(Run.id)
        .where(Run.conversation_id == conversation_id)
        .order_by(Run.created_at.desc())
        .limit(limit)
        .subquery()
    )
    # Main query: load those runs in ascending order with arbiter joined
    result = await db.execute(
        select(Run)
        .where(Run.id.in_(select(subq)))
        .options(selectinload(Run.arbiter_result))
        .order_by(Run.created_at.asc())
    )
    return result.scalars().all()

