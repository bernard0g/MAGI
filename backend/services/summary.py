"""MAGI System — Conversation summary builder (M3-S3).

Builds a compact, deterministic plaintext summary of conversation runs
that fall outside the short-term context window.

Design constraints:
- No LLM calls — purely extractive, deterministic.
- Summaries are stored in Conversation.summary (already exists on the model).
- Summary covers runs OLDER than the most recent MAX_CONTEXT_RUNS.
- Summary is rebuilt only when the conversation grows beyond the window.
- Summary format is designed for seamless injection into agent prompts.
"""
from __future__ import annotations

import logging
from typing import Sequence

from models.run import Run

logger = logging.getLogger(__name__)

# How many characters to keep from each run's final answer in the summary
_MAX_ANSWER_CHARS = 200
# How many characters to keep from each run's prompt in the summary
_MAX_PROMPT_CHARS = 120


def build_summary(older_runs: Sequence[Run]) -> str:
    """
    Build a compact summary string from runs that fall outside the recent window.

    Each run contributes one block:
        - User asked: <truncated prompt>
        - MAGI concluded: <truncated final answer>

    Returns empty string if no valid runs are provided.
    """
    if not older_runs:
        return ""

    blocks: list[str] = []
    for run in older_runs:
        ab = run.arbiter_result
        if ab is None:
            continue  # skip runs without arbiter data

        prompt_snippet = run.prompt[:_MAX_PROMPT_CHARS]
        if len(run.prompt) > _MAX_PROMPT_CHARS:
            prompt_snippet += "…"

        answer_snippet = ab.final_answer[:_MAX_ANSWER_CHARS]
        if len(ab.final_answer) > _MAX_ANSWER_CHARS:
            answer_snippet += "…"

        blocks.append(
            f"- User asked: {prompt_snippet}\n"
            f"  MAGI concluded: {answer_snippet}"
        )

    if not blocks:
        return ""

    return "Earlier in this conversation:\n" + "\n".join(blocks)
