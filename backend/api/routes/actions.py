"""API route: /api/actions — n8n action-execution layer.

MAGI is the decision layer: the 3 agents + arbitration decide whether an
answer/action is safe. n8n is the execution layer: a workflow the user
builds themselves, which actually does something in the real world (send
an email, hit an API, post a message, etc). This route is only the bridge
between the two — it looks up an already-arbitrated run and, unless MAGI
rejected it, POSTs the result to the configured n8n webhook URL.
"""
from __future__ import annotations

import logging

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from persistence import runs as run_store
from persistence import settings as settings_store

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/actions", tags=["actions"])

_WEBHOOK_SECRET_KEY = "n8n_webhook_url"


class ExecuteActionRequest(BaseModel):
    run_id: str


class ExecuteActionResponse(BaseModel):
    status: str  # "sent" | "blocked"
    detail: str


@router.post("/execute", response_model=ExecuteActionResponse)
async def execute_action(
    body: ExecuteActionRequest,
    db: AsyncSession = Depends(get_db),
) -> ExecuteActionResponse:
    """Authorize and dispatch a run's result to the configured n8n webhook."""
    webhook_url = await settings_store.get_secret(db, _WEBHOOK_SECRET_KEY)
    if not webhook_url:
        raise HTTPException(
            status_code=400,
            detail="No n8n webhook configured. Set one in Settings first.",
        )

    run = await run_store.get_run_detail(db, body.run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Run not found")

    ab = run.arbiter_result
    if ab is None:
        raise HTTPException(status_code=422, detail="Run has no arbitration result yet")

    if ab.decision_mode == "reject":
        return ExecuteActionResponse(
            status="blocked",
            detail="MAGI rejected this run — action not authorized.",
        )

    payload = {
        "run_id": run.id,
        "prompt": run.prompt,
        "final_answer": ab.final_answer,
        "decision_mode": ab.decision_mode,
        "winner": ab.winner,
        "explanation": ab.explanation,
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(webhook_url, json=payload)
            resp.raise_for_status()
    except httpx.HTTPError as e:
        logger.error(f"[actions] n8n webhook call failed: {e}")
        raise HTTPException(status_code=502, detail=f"n8n webhook call failed: {e}")

    logger.info(f"[actions] Run {run.id} dispatched to n8n webhook")
    return ExecuteActionResponse(status="sent", detail="Action dispatched to n8n.")
