"""MAGI System — Conversation context builder (M3-S1 + M3-S4).

Builds a bounded, deterministic context string for injection into agent prompts.
Handles both short-thread (verbatim) and long-thread (summary + recent verbatim) cases.

M3-S1: short conversations (≤ VERBATIM_WINDOW runs)
    → inject last N turns verbatim

M3-S4: longer conversations (> VERBATIM_WINDOW runs)
    → inject stored summary for older turns
    → inject last VERBATIM_WINDOW turns verbatim

Safety invariants:
- Returns empty string on any failure — never crashes orchestration
- conversation_id is None → no context (standalone query)
- db is None → no context (degraded mode)
"""
from __future__ import annotations

import logging
from typing import Sequence

from sqlalchemy.ext.asyncio import AsyncSession

from models.run import Run
from persistence.runs import get_context_runs
from persistence.conversations import get_by_id as get_conversation

logger = logging.getLogger(__name__)

# How many recent turns are always injected verbatim
VERBATIM_WINDOW = 4


def _format_verbatim_block(runs: Sequence[Run]) -> str:
    """Format the most recent N runs as verbatim User/MAGI pairs."""
    lines: list[str] = ["Recent conversation:"]
    valid = False
    for run in runs:
        ab = run.arbiter_result
        if ab is None:
            continue
        lines.append(f"User: {run.prompt}")
        lines.append(f"MAGI: {ab.final_answer}")
        lines.append("")
        valid = True
    return "\n".join(lines).rstrip() if valid else ""


def _format_short_context(runs: Sequence[Run]) -> str:
    """Format the full thread verbatim (M3-S1 path — short threads)."""
    lines: list[str] = ["Conversation context:"]
    valid = False
    for run in runs:
        ab = run.arbiter_result
        if ab is None:
            continue
        lines.append(f"User: {run.prompt}")
        lines.append(f"MAGI: {ab.final_answer}")
        lines.append("")
        valid = True
    return "\n".join(lines).rstrip() if valid else ""


async def build_conversation_context(
    conversation_id: str | None,
    db: AsyncSession | None,
    limit: int = VERBATIM_WINDOW,
) -> str:
    """
    Return a formatted context string for the given conversation.

    Short thread (≤ VERBATIM_WINDOW prior runs):
        → full verbatim context (M3-S1 behaviour, unchanged)

    Long thread (> VERBATIM_WINDOW prior runs):
        → stored summary for older runs (M3-S3/S4)
        → verbatim block for the most recent VERBATIM_WINDOW runs

    Returns empty string when:
    - conversation_id is None
    - db is None
    - no prior runs exist
    - any fetch error occurs (fail-open)
    """
    if not conversation_id or db is None:
        return ""

    try:
        recent_runs = await get_context_runs(db, conversation_id, limit=VERBATIM_WINDOW)
    except Exception as exc:
        logger.warning("[context] Failed to fetch context for %s: %s", conversation_id, exc)
        return ""

    if not recent_runs:
        return ""

    # Determine total run count (cheap: just check if there are more beyond the window)
    try:
        conversation = await get_conversation(db, conversation_id)
        total_run_count = conversation.run_count if conversation else len(recent_runs)
    except Exception:
        total_run_count = len(recent_runs)

    # Short-thread path (M3-S1 — unchanged behaviour)
    if total_run_count <= VERBATIM_WINDOW:
        ctx = _format_short_context(recent_runs)
        return ctx

    # Long-thread path (M3-S4): summary + recent verbatim
    # 1. Load stored summary from the conversation row
    summary_block = ""
    try:
        if conversation and conversation.summary:
            summary_block = conversation.summary
    except Exception:
        pass  # missing summary is fine — degrade gracefully

    # 2. Format the recent verbatim block
    recent_block = _format_verbatim_block(recent_runs)

    # 3. Compose: summary → recent verbatim
    parts = [p for p in [summary_block, recent_block] if p]
    if not parts:
        return ""

    return "\n\n".join(parts)


def inject_context_into_prompt(
    prompt: str,
    context: str,
) -> str:
    """
    Combine conversation context with the current user message.

    Returns the original prompt unchanged when context is empty.

    Output format when context is present:
        <context block>

        Current query:
        <user prompt>

        Answer the current query. Use the conversation context above
        when it is relevant to the current question.
    """
    if not context:
        return prompt

    return (
        f"{context}\n\n"
        f"Current query:\n{prompt}\n\n"
        "Answer the current query. "
        "Use the conversation context above when it is relevant."
    )
