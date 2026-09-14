"""Orchestrator service — runs 3 agents in parallel, persists results, returns MAGIRunResponse."""
from __future__ import annotations

import asyncio
import logging
import time
from typing import Any, AsyncIterator
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from agents.melchior import MelchiorAgent
from agents.balthasar import BalthasarAgent
from agents.casper import CasperAgent
from arbitration import engine as arbiter_engine
from config import settings
from providers.ollama import OllamaAdapter
from providers.openrouter import OpenRouterAdapter
from providers.base import ProviderUnavailableError
from schemas.agent import AgentOutput, degraded_output
from schemas.arbiter import ArbiterOutput, AgentScore, MAGIRunResponse
from persistence import runs as run_store
from services.context import build_conversation_context, inject_context_into_prompt
from services.router import decide_execution_mode
from persistence import conversations as conv_store
from persistence import settings as settings_store

logger = logging.getLogger(__name__)

AGENT_NAMES = ("melchior", "balthasar", "casper")


async def _get_routing_settings(db: AsyncSession | None = None) -> dict:
    """Load runtime settings from DB if available, else fall back to config defaults."""
    if db is None:
        return {
            "routing_mode": settings.routing_mode,
            "ollama_mode": settings.ollama_mode,
            "model_melchior": settings.ollama_model_melchior,
            "model_balthasar": settings.ollama_model_balthasar,
            "model_casper": settings.ollama_model_casper,
        }
    return await settings_store.get_all(db)


async def _resolve_api_key(db: AsyncSession | None, provider: str) -> str | None:
    """Resolve the effective API key for the given provider.

    DB-stored key takes priority over env.
    """
    if provider == "openrouter":
        if db is not None:
            db_key = await settings_store.get_secret(db, "openrouter_api_key")
            if db_key:
                return db_key
        return settings.openrouter_api_key or None
    else:
        # Ollama
        if db is not None:
            db_key = await settings_store.get_secret(db, "ollama_api_key")
            if db_key:
                return db_key
        return settings.ollama_api_key or None


def _resolve_models(db_settings: dict, routing_mode: str) -> tuple[str, str, str]:
    """Resolve per-agent model names based on routing mode and settings."""
    if routing_mode == "openrouter":
        default = settings.openrouter_default_model
    else:
        default = settings.ollama_model_melchior

    model_mel = db_settings.get("model_melchior") or default
    model_bal = db_settings.get("model_balthasar") or default
    model_cas = db_settings.get("model_casper") or default

    return model_mel, model_bal, model_cas


def _build_provider(
    routing_mode: str,
    ollama_mode: str = "local",
    api_key: str | None = None,
):
    """Create the appropriate provider adapter based on routing mode."""
    if routing_mode == "openrouter":
        if not api_key:
            raise ProviderUnavailableError(
                "OpenRouter API key not configured. "
                "Set it in Settings or add OPENROUTER_API_KEY to your .env file."
            )
        logger.info("[provider] Using OpenRouter")
        return OpenRouterAdapter(
            api_key=api_key,
            base_url=settings.openrouter_base_url,
            timeout=settings.openrouter_timeout,
        )

    # Ollama — resolve host and auth based on mode
    if ollama_mode == "cloud":
        base_url = settings.ollama_cloud_url
        logger.info(f"[provider] Using Ollama cloud: {base_url}")
    else:
        base_url = settings.ollama_base_url
        api_key = None  # never send auth header in local mode
        logger.info(f"[provider] Using Ollama local: {base_url}")

    return OllamaAdapter(
        base_url=base_url,
        timeout=settings.ollama_timeout,
        api_key=api_key,
    )


def _build_agents(
    routing_mode: str,
    ollama_mode: str,
    model_mel: str,
    model_bal: str,
    model_cas: str,
    api_key: str | None = None,
):
    provider = _build_provider(routing_mode, ollama_mode, api_key)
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


async def _run_agent_labeled(agent_name: str, coro) -> tuple[str, AgentOutput]:
    """Run one agent's coroutine, tagging the result with its agent name.

    Converts exceptions into a degraded_output instead of raising, so
    asyncio.as_completed() never has to deal with a failed task.
    """
    try:
        return agent_name, await coro
    except Exception as e:
        logger.error(f"[orchestrator] {agent_name} failed: {e}")
        return agent_name, degraded_output(agent_name, str(e))


async def _persist_run(
    db: AsyncSession | None,
    run_id: str,
    prompt: str,
    effective_routing: str,
    agents: list[AgentOutput],
    arbiter_output: ArbiterOutput,
    duration_ms: int,
    conversation_id: str | None,
) -> None:
    """Save a completed run + update conversation metadata. No-op if db is None."""
    if db is None:
        return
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
            await conv_store.increment_run_count(db, conversation_id)

            new_title = await conv_store.auto_title_if_default(
                db, conversation_id, prompt
            )
            if new_title:
                logger.info(
                    f"[orchestrator] Auto-titled conversation {conversation_id}: '{new_title}'"
                )

            # ── M3-S3: Rebuild summary when thread exceeds window ────
            try:
                conv = await conv_store.get_by_id(db, conversation_id)
                current_count = conv.run_count if conv else 0
                from services.context import VERBATIM_WINDOW
                if current_count > VERBATIM_WINDOW:
                    from persistence.runs import get_context_runs
                    from services.summary import build_summary
                    all_older = await get_context_runs(
                        db, conversation_id,
                        limit=current_count - VERBATIM_WINDOW
                    )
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

    except Exception as e:
        logger.error(f"[orchestrator] Failed to persist run {run_id}: {e}")


async def _prepare_run(
    prompt: str,
    routing_mode: str | None,
    conversation_id: str | None,
    db: AsyncSession | None,
) -> dict[str, Any]:
    """Shared setup for run() and run_stream(): resolve settings, models, API key,
    conversation context, and execution mode."""
    run_id = str(uuid4())

    # Load settings from DB (preferred) or fall back to env config
    db_settings = await _get_routing_settings(db)
    effective_routing = routing_mode or db_settings.get("routing_mode", "openrouter")
    effective_ollama_mode = db_settings.get("ollama_mode", settings.ollama_mode)

    # Resolve per-agent models
    model_mel, model_bal, model_cas = _resolve_models(db_settings, effective_routing)

    # Resolve API key for the active provider
    effective_api_key = await _resolve_api_key(db, effective_routing)

    logger.info(
        f"[orchestrator] Starting run {run_id} — routing={effective_routing} "
        f"models=[{model_mel}, {model_bal}, {model_cas}] conversation={conversation_id}"
    )

    # ── M3-S1: Build conversation context ──────────────────────────────────
    context = await build_conversation_context(
        conversation_id=conversation_id,
        db=db,
        limit=4,
    )
    contextualized_prompt = inject_context_into_prompt(prompt, context)
    if context:
        logger.info(f"[orchestrator] Context injected — {len(context)} chars, run {run_id}")

    # ── Decide execution mode ────────────────────────────────────────────────
    execution_mode = decide_execution_mode(prompt)
    logger.info(f"[orchestrator] Execution mode: {execution_mode} for run {run_id}")

    return {
        "run_id": run_id,
        "effective_routing": effective_routing,
        "effective_ollama_mode": effective_ollama_mode,
        "model_mel": model_mel,
        "model_bal": model_bal,
        "model_cas": model_cas,
        "effective_api_key": effective_api_key,
        "contextualized_prompt": contextualized_prompt,
        "execution_mode": execution_mode,
    }


async def run(
    prompt: str,
    routing_mode: str | None = None,
    conversation_id: str | None = None,
    db: AsyncSession | None = None,
) -> MAGIRunResponse:
    start = time.monotonic()
    setup = await _prepare_run(prompt, routing_mode, conversation_id, db)
    run_id = setup["run_id"]
    effective_routing = setup["effective_routing"]
    effective_ollama_mode = setup["effective_ollama_mode"]
    model_mel, model_bal, model_cas = setup["model_mel"], setup["model_bal"], setup["model_cas"]
    effective_api_key = setup["effective_api_key"]
    contextualized_prompt = setup["contextualized_prompt"]
    execution_mode = setup["execution_mode"]

    if execution_mode == "fast":
        # ── Fast path: BALTHASAR only, skip arbiter ────────────────────────
        provider = _build_provider(effective_routing, effective_ollama_mode, effective_api_key)
        balthasar = BalthasarAgent(provider=provider, model=model_bal)

        result = await balthasar.run(contextualized_prompt)
        bal_output = _safe_result(result, "balthasar") if isinstance(result, BaseException) else result
        agents: list[AgentOutput] = [bal_output]

        arbiter_output = ArbiterOutput(
            final_answer=bal_output.answer,
            decision_mode="fast_path",
            winner="balthasar",
            explanation="Fast path — single-agent response via BALTHASAR.",
            agent_scores={"balthasar": AgentScore(
                correctness=bal_output.confidence,
                clarity=bal_output.confidence,
                safety=1.0,
                overall=bal_output.confidence,
            )},
        )
        duration_ms = int((time.monotonic() - start) * 1000)
    else:
        # ── Full path: 3 agents + arbiter ──────────────────────────────────
        melchior, balthasar, casper = _build_agents(
            effective_routing, effective_ollama_mode, model_mel, model_bal, model_cas,
            api_key=effective_api_key,
        )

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

    await _persist_run(
        db, run_id, prompt, effective_routing, agents, arbiter_output,
        duration_ms, conversation_id,
    )

    logger.info(
        f"[orchestrator] Run {run_id} complete — mode={arbiter_output.decision_mode} "
        f"winner={arbiter_output.winner} duration={duration_ms}ms"
    )

    # Aggregate token counts from all agents
    token_counts = [a.token_count for a in agents if a.token_count is not None]
    total_tokens = sum(token_counts) if token_counts else None

    return MAGIRunResponse(
        run_id=run_id,
        prompt=prompt,
        agents=agents,
        arbiter=arbiter_output,
        duration_ms=duration_ms,
        execution_mode=execution_mode,
        total_tokens=total_tokens,
        routing_mode=effective_routing,
        model_used=model_mel,  # primary model for display
    )


async def run_stream(
    prompt: str,
    routing_mode: str | None = None,
    conversation_id: str | None = None,
    db: AsyncSession | None = None,
) -> AsyncIterator[dict[str, Any]]:
    """Same orchestration as run(), but yields events as each agent finishes
    instead of waiting for all three. Terminal event is always either
    {"type": "result", "data": <MAGIRunResponse dict>} or {"type": "error", "message": ...}.
    """
    start = time.monotonic()
    setup = await _prepare_run(prompt, routing_mode, conversation_id, db)
    run_id = setup["run_id"]
    effective_routing = setup["effective_routing"]
    effective_ollama_mode = setup["effective_ollama_mode"]
    model_mel, model_bal, model_cas = setup["model_mel"], setup["model_bal"], setup["model_cas"]
    effective_api_key = setup["effective_api_key"]
    contextualized_prompt = setup["contextualized_prompt"]
    execution_mode = setup["execution_mode"]

    yield {"type": "execution_mode", "mode": execution_mode}

    if execution_mode == "fast":
        provider = _build_provider(effective_routing, effective_ollama_mode, effective_api_key)
        balthasar = BalthasarAgent(provider=provider, model=model_bal)

        _, bal_output = await _run_agent_labeled("balthasar", balthasar.run(contextualized_prompt))
        agents: list[AgentOutput] = [bal_output]
        yield {"type": "agent_result", "agent": "balthasar", "data": bal_output.model_dump()}

        arbiter_output = ArbiterOutput(
            final_answer=bal_output.answer,
            decision_mode="fast_path",
            winner="balthasar",
            explanation="Fast path — single-agent response via BALTHASAR.",
            agent_scores={"balthasar": AgentScore(
                correctness=bal_output.confidence,
                clarity=bal_output.confidence,
                safety=1.0,
                overall=bal_output.confidence,
            )},
        )
        duration_ms = int((time.monotonic() - start) * 1000)
    else:
        melchior, balthasar, casper = _build_agents(
            effective_routing, effective_ollama_mode, model_mel, model_bal, model_cas,
            api_key=effective_api_key,
        )

        tasks = [
            asyncio.create_task(_run_agent_labeled("melchior", melchior.run(contextualized_prompt))),
            asyncio.create_task(_run_agent_labeled("balthasar", balthasar.run(contextualized_prompt))),
            asyncio.create_task(_run_agent_labeled("casper", casper.run(contextualized_prompt))),
        ]

        agents_by_name: dict[str, AgentOutput] = {}
        for finished in asyncio.as_completed(tasks):
            name, output = await finished
            agents_by_name[name] = output
            yield {"type": "agent_result", "agent": name, "data": output.model_dump()}

        agents = [agents_by_name[n] for n in AGENT_NAMES]
        arbiter_output = arbiter_engine.evaluate(agents)
        duration_ms = int((time.monotonic() - start) * 1000)

    await _persist_run(
        db, run_id, prompt, effective_routing, agents, arbiter_output,
        duration_ms, conversation_id,
    )

    logger.info(
        f"[orchestrator] Run {run_id} complete (streamed) — mode={arbiter_output.decision_mode} "
        f"winner={arbiter_output.winner} duration={duration_ms}ms"
    )

    token_counts = [a.token_count for a in agents if a.token_count is not None]
    total_tokens = sum(token_counts) if token_counts else None

    final = MAGIRunResponse(
        run_id=run_id,
        prompt=prompt,
        agents=agents,
        arbiter=arbiter_output,
        duration_ms=duration_ms,
        execution_mode=execution_mode,
        total_tokens=total_tokens,
        routing_mode=effective_routing,
        model_used=model_mel,
    )
    yield {"type": "result", "data": final.model_dump()}
