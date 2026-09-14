"""MAGI System — AgentOutput and RunRequest schemas."""
from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field


class AgentOutput(BaseModel):
    agent: Literal["melchior", "balthasar", "casper"]
    answer: str
    confidence: float = Field(ge=0.0, le=1.0)
    reasoning_summary: str
    risk_flags: list[str] = Field(default_factory=list)
    suggested_action: Literal["approve", "revise", "reject"]
    # Runtime metadata (not from LLM)
    error: str | None = None
    duration_ms: int = 0
    token_count: int | None = None  # eval_count from Ollama usage metrics


class RunRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=8000)
    routing_mode: str | None = None  # None = use the routing mode saved in Settings
    conversation_id: str | None = None   # optional; attaches run to a conversation thread


# Degraded placeholder when an agent fails
def degraded_output(agent_name: Literal["melchior", "balthasar", "casper"], error: str) -> AgentOutput:
    return AgentOutput(
        agent=agent_name,
        answer="[AGENT UNAVAILABLE] This agent failed to respond.",
        confidence=0.0,
        reasoning_summary="Agent execution failed.",
        risk_flags=["agent_failure"],
        suggested_action="revise",
        error=error,
    )
