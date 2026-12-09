"""POST /api/magi/run — main MAGI orchestration endpoint (with DB persistence)."""
from __future__ import annotations

import json
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from database import AsyncSessionLocal, get_db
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


@router.post("/run/stream")
async def run_magi_stream(request: RunRequest) -> StreamingResponse:
    """Same as /run, but streams each agent's result as an SSE event as soon as
    it finishes, instead of waiting for all three. Final event is type "result"
    (full MAGIRunResponse) or "error"."""

    # A Depends(get_db) session is closed before the stream body runs, so the stream owns its session.
    async def event_stream():
        async with AsyncSessionLocal() as db:
            try:
                async for event in orchestrator.run_stream(
                    prompt=request.prompt,
                    routing_mode=request.routing_mode,
                    conversation_id=request.conversation_id,
                    db=db,
                ):
                    yield f"data: {json.dumps(event)}\n\n"
                await db.commit()
            except Exception as e:
                await db.rollback()
                logger.exception(f"Streamed orchestration failed: {e}")
                yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
