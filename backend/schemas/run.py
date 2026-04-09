"""Pydantic schemas for Run transport (detail + summary views)."""
from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel

from schemas.agent import AgentOutput
from schemas.arbiter import ArbiterOutput


class RunSummary(BaseModel):
    """Lightweight schema for listing runs (sidebar, history)."""
    id: str
    conversation_id: str | None
    prompt: str
    decision_mode: str
    winner: str
    duration_ms: int
    created_at: datetime

    model_config = {"from_attributes": True}


class RunDetail(BaseModel):
    """Full schema with all agent outputs and arbiter result."""
    id: str
    conversation_id: str | None
    prompt: str
    routing_mode: str
    agents: list[AgentOutput]
    arbiter: ArbiterOutput
    duration_ms: int
    created_at: datetime
