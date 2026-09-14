"""MAGI System — ArbiterOutput schema."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel

# Real runtime import — no circular dependency exists between arbiter and agent.
# TYPE_CHECKING-only import broke Pydantic v2 model resolution at runtime.
from schemas.agent import AgentOutput  # noqa: F401 (re-exported for callers)


class AgentScore(BaseModel):
    correctness: float
    clarity: float
    safety: float
    overall: float


class ArbiterOutput(BaseModel):
    final_answer: str
    decision_mode: Literal["majority", "merged", "revise", "reject", "fast_path"]
    winner: Literal["melchior", "balthasar", "casper", "merged"]
    explanation: str
    agent_scores: dict[str, AgentScore]


class MAGIRunResponse(BaseModel):
    run_id: str
    prompt: str
    agents: list[AgentOutput]
    arbiter: ArbiterOutput
    duration_ms: int
    execution_mode: Literal["fast", "full"] = "full"
    total_tokens: int | None = None  # sum of agent eval_counts
    routing_mode: str = "openrouter"
    model_used: str = ""  # primary model displayed to user


# Ensure forward references are fully resolved for Pydantic v2
MAGIRunResponse.model_rebuild()
