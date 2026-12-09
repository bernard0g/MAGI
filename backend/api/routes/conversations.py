"""API route: /api/conversations — CRUD for conversation threads."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.conversation import (
    ConversationCreate,
    ConversationOut,
    ConversationUpdate,
    ConversationListResponse,
)
from schemas.run import RunSummary
from persistence import conversations as conv_store
from persistence import runs as run_store

router = APIRouter(prefix="/api/conversations", tags=["conversations"])


@router.post("", response_model=ConversationOut, status_code=201)
async def create_conversation(
    body: ConversationCreate,
    db: AsyncSession = Depends(get_db),
) -> ConversationOut:
    conv = await conv_store.create(db, title=body.title)
    return ConversationOut.model_validate(conv)


@router.get("", response_model=ConversationListResponse)
async def list_conversations(
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> ConversationListResponse:
    convs = await conv_store.list_all(db, limit=limit, offset=offset)
    return ConversationListResponse(
        conversations=[ConversationOut.model_validate(c) for c in convs],
        total=len(convs),
    )


@router.get("/{conversation_id}", response_model=ConversationOut)
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
) -> ConversationOut:
    conv = await conv_store.get_by_id(db, conversation_id)
    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return ConversationOut.model_validate(conv)


@router.patch("/{conversation_id}", response_model=ConversationOut)
async def update_conversation_title(
    conversation_id: str,
    body: ConversationUpdate,
    db: AsyncSession = Depends(get_db),
) -> ConversationOut:
    conv = await conv_store.update_title(db, conversation_id, body.title)
    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return ConversationOut.model_validate(conv)


@router.delete("/{conversation_id}", status_code=204, response_model=None)
async def delete_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    deleted = await conv_store.soft_delete(db, conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")


@router.get("/{conversation_id}/runs", response_model=list[RunSummary])
async def list_conversation_runs(
    conversation_id: str,
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> list[RunSummary]:
    runs = await run_store.list_runs_for_conversation(db, conversation_id, limit=limit, offset=offset)
    return [RunSummary.model_validate(r) for r in runs]
