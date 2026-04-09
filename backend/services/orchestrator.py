"""Orchestrator service — runs 3 agents in parallel, persists results, returns MAGIRunResponse."""
from __future__ import annotations

import asyncio
import logging
import time
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from agents.melchior import MelchiorAgent
from agents.balthasar import BalthasarAgent
from agents.casper import CasperAgent
from arbitration import engine as arbiter_engine
from config import settings
from providers.ollama import OllamaAdapter
from providers.openclaude import OpenClaudeAdapter
from providers.base import ProviderUnavailableError
from schemas.agent import AgentOutput, degraded_output
from schemas.arbiter import MAGIRunResponse
from persistence import runs as run_store
from services.context import build_conversation_context, inject_context_into_prompt
from persistence import conversations as conv_store
from persistence import settings as settings_store

logger = logging.getLogger(__name__)

AGENT_NAMES = ("melchior", "balthasar", "casper")


async def _get_routing_settings(db: AsyncSession | None = None) -> dict:
    """Load runtime settings from DB if available, else fall back to config defaults."""
    if db is None:
        return {
            "routing_mode": settings.routing_mode,
            "model_melchior": settings.ollama_model_melchior,
            "model_balthasar": settings.ollama_model_balthasar,
            "model_casper": settings.ollama_model_casper,
        }
    return await settings_store.get_all(db)


def _build_provider(routing_mode: str):
    if routing_mode == "openclaude" and settings.openclaude_enabled:
        return OpenClaudeAdapter(base_url=settings.openclaude_base_url, timeout=settings.ollama_timeout)
    return OllamaAdapter(base_url=settings.ollama_base_url, timeout=settings.ollama_timeout)


def _build_agents(routing_mode: str, model_mel: str, model_bal: str, model_cas: str):
    provider = _build_provider(routing_mode)
    return (
        MelchiorAgent(provider=provider, model=model_mel),
        BalthasarAgent(provider=provider, model=model_bal),
        CasperAgent(provider=provider, model=model_cas),
    )


def _safe_result(result, agent_name) -> AgentOutput:
    if isinstance(result, BaseException):
        logger.error(f"[orchestrator] {agent_name} failed: {result}")
        return degraded_output(agent_name, str(result))
    return result


async def run(
    prompt: str,
    routing_mode: str | None = None,
    conversation_id: str | None = None,
    db: AsyncSession | None = None,
) -> MAGIRunResponse:
    start = time.monotonic()
    run_id = str(uuid4())

    # Load settings from DB (preferred) or fall back to env config
    db_settings = await _get_routing_settings(db)
    effective_routing = routing_mode or db_settings.get("routing_mode", "ollama")
    model_mel = db_settings.get("model_melchior", settings.ollama_model_melchior)
    model_bal = db_settings.get("model_balthasar", settings.ollama_model_balthasar)
    model_cas = db_settings.get("model_casper", settings.ollama_model_casper)

    logger.info(f"[orchestrator] Starting run {run_id} — routing={effective_routing} conversation={conversation_id}")

    # ── M3-S1: Build conversation context ──────────────────────────────────
    # Fetch the last 4 prior turns (prompt + final_answer) for this conversation.
    # Raw prompt is preserved in the run record; agents receive the contextualized prompt.
    context = await build_conversation_context(
        conversation_id=conversation_id,
        db=db,
        limit=4,
    )
    contextualized_prompt = inject_context_into_prompt(prompt, context)
    if context:
        logger.info(f"[orchestrator] Context injected — {len(context)} chars, run {run_id}")

    melchior, balthasar, casper = _build_agents(effective_routing, model_mel, model_bal, model_cas)

    results = await asyncio.gather(
        melchior.run(contextualized_prompt),
        balthasar.run(contextualized_prompt),
        casper.run(contextualized_prompt),
        return_exceptions=True,
    )

    agents: list[AgentOutput] = [
        _safe_result(results[0], "melchior"),
        _safe_result(results[1], "balthasar"),
        _safe_result(results[2], "casper"),
    ]

    arbiter_output = arbiter_engine.evaluate(agents)
    duration_ms = int((time.monotonic() - start) * 1000)

    # Persist to database if a session is provided
    if db is not None:
        try:
            await run_store.save_run(
                db=db,
                run_id=run_id,
                prompt=prompt,
                routing_mode=effective_routing,
                agents=agents,
                arbiter=arbiter_output,
                duration_ms=duration_ms,
                conversation_id=conversation_id,
            )
            if conversation_id:
                # Increment run count first so auto-title sees the updated count
                await conv_store.increment_run_count(db, conversation_id)

                # ── M3-S2: Auto-title after the first run ────────────────
                # Only triggers when conversation still has the default title.
                # Safe: returns None silently if already user-renamed.
                new_title = await conv_store.auto_title_if_default(
                    db, conversation_id, prompt
                )
                if new_title:
                    logger.info(
                        f"[orchestrator] Auto-titled conversation {conversation_id}: '{new_title}'"
                    )

                # ── M3-S3: Rebuild summary when thread exceeds window ────
                # Only compute when there are older runs that need compression.
                try:
                    conv = await conv_store.get_by_id(db, conversation_id)
                    current_count = conv.run_count if conv else 0
                    from services.context import VERBATIM_WINDOW
                    if current_count > VERBATIM_WINDOW:
                        # Fetch older runs (beyond the verbatim window) for summary
                        from persistence.runs import get_context_runs
                        from services.summary import build_summary
                        all_older = await get_context_runs(
                            db, conversation_id,
                            limit=current_count - VERBATIM_WINDOW
                        )
                        # Exclude the most recent VERBATIM_WINDOW runs
                        older_runs = all_older[: max(0, len(all_older) - VERBATIM_WINDOW)]
                        if older_runs:
                            summary_text = build_summary(older_runs)
                            if summary_text:
                                await conv_store.store_summary(
                                    db, conversation_id, summary_text
                                )
                                logger.info(
                                    f"[orchestrator] Summary updated for {conversation_id} "
                                    f"({len(summary_text)} chars)"
                                )
                except Exception as summary_err:
                    logger.warning(
                        f"[orchestrator] Summary generation failed for {conversation_id}: {summary_err}"
                    )
                    # Non-fatal — context fallback handles missing summary

        except Exception as e:
            logger.error(f"[orchestrator] Failed to persist run {run_id}: {e}")
            # Don't fail the response — persistence errors are non-fatal

    logger.info(
        f"[orchestrator] Run {run_id} complete — mode={arbiter_output.decision_mode} "
        f"winner={arbiter_output.winner} duration={duration_ms}ms"
    )

    return MAGIRunResponse(
        run_id=run_id,
        prompt=prompt,
        agents=agents,
        arbiter=arbiter_output,
        duration_ms=duration_ms,
    )
