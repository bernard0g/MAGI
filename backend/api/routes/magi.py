"""POST /api/magi/run — main MAGI orchestration endpoint (with DB persistence)."""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.agent import RunRequest
from schemas.arbiter import MAGIRunResponse
from services import orchestrator

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/magi", tags=["magi"])


@router.post("/run", response_model=MAGIRunResponse)
async def run_magi(
    request: RunRequest,
    db: AsyncSession = Depends(get_db),
) -> MAGIRunResponse:
    """Send a prompt to all 3 MAGI agents, arbitrate, persist, and return full results."""
    try:
        result = await orchestrator.run(
            prompt=request.prompt,
            routing_mode=request.routing_mode,
            conversation_id=request.conversation_id,
            db=db,
        )
        return result
    except Exception as e:
        logger.exception(f"Orchestration failed: {e}")
        raise HTTPException(status_code=500, detail=f"MAGI orchestration error: {str(e)}")
