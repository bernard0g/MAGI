"""MAGI Arbitration Engine — deterministic rule-based arbitration."""
from __future__ import annotations

import logging

from schemas.agent import AgentOutput
from schemas.arbiter import AgentScore, ArbiterOutput

logger = logging.getLogger(__name__)

# Thresholds
_REJECT_CONF = 0.70
_REVISE_CONF = 0.60
_LOW_CONF = 0.40


def evaluate(outputs: list[AgentOutput]) -> ArbiterOutput:
    """Apply deterministic arbitration rules and return final ArbiterOutput."""
    by_name = {o.agent: o for o in outputs}
    casper = by_name.get("casper")
    mel = by_name.get("melchior")
    bal = by_name.get("balthasar")

    scores = {o.agent: _compute_score(o) for o in outputs}

    # ── Rule 1: Safety gate — CASPER hard reject ──────────────────────────────
    if (
        casper
        and casper.suggested_action == "reject"
        and casper.confidence >= _REJECT_CONF
        and casper.error is None
    ):
        logger.info("[arbiter] Rule 1 triggered: CASPER hard reject")
        return ArbiterOutput(
            final_answer=(
                "⛔ MAGI SYSTEM BLOCKED\n\n"
                "CASPER has rejected this output due to critical risk flags.\n"
                f"Flags: {', '.join(casper.risk_flags) or 'unspecified'}\n\n"
                "Please revise your query or consult a qualified expert."
            ),
            decision_mode="reject",
            winner="casper",
            explanation=(
                f"CASPER flagged critical risk (confidence {casper.confidence:.0%}). "
                f"Risk flags: {casper.risk_flags}. Hard block applied."
            ),
            agent_scores=scores,
        )

    # ── Rule 2: Majority consensus (≥ 2 approve) ─────────────────────────────
    approvals = [o for o in outputs if o.suggested_action == "approve" and o.error is None]
    if len(approvals) >= 2:
        best = max(approvals, key=lambda o: scores[o.agent].overall)
        logger.info(f"[arbiter] Rule 2 triggered: majority consensus — winner={best.agent}")
        return ArbiterOutput(
            final_answer=best.answer,
            decision_mode="majority",
            winner=best.agent,  # type: ignore[arg-type]
            explanation=(
                f"{len(approvals)}/3 agents approved. "
                f"{best.agent.upper()} selected as winner by highest overall score "
                f"({scores[best.agent].overall:.2f})."
            ),
            agent_scores=scores,
        )

    # ── Rule 3: CASPER revise gate ────────────────────────────────────────────
    if (
        casper
        and casper.suggested_action == "revise"
        and casper.confidence >= _REVISE_CONF
        and casper.error is None
    ):
        primary = mel or bal
        if primary and primary.error is None:
            caveat = ""
            if casper.risk_flags:
                caveat = f"\n\n⚠ CASPER review flags: {', '.join(casper.risk_flags)}"
            logger.info("[arbiter] Rule 3 triggered: CASPER revise")
            return ArbiterOutput(
                final_answer=primary.answer + caveat,
                decision_mode="revise",
                winner=primary.agent,  # type: ignore[arg-type]
                explanation=(
                    f"CASPER requested revision (confidence {casper.confidence:.0%}). "
                    f"Primary answer from {primary.agent.upper()} presented with risk annotations."
                ),
                agent_scores=scores,
            )

    # ── Rule 4: Low confidence fallback ──────────────────────────────────────
    working = [o for o in outputs if o.error is None]
    if not working or all(o.confidence < _LOW_CONF for o in working):
        logger.info("[arbiter] Rule 4 triggered: low confidence fallback")
        return ArbiterOutput(
            final_answer=(
                "⚠ MAGI UNCERTAIN\n\n"
                "All three agents reported low confidence on this query. "
                "Please refine or rephrase your question for a more reliable result."
            ),
            decision_mode="merged",
            winner="merged",
            explanation="All agents reported low confidence (< 40%). Fallback message returned.",
            agent_scores=scores,
        )

    # ── Rule 5: Default — MELCHIOR primary, best available ───────────────────
    primary = next((o for o in [mel, bal] if o and o.error is None), working[0] if working else outputs[0])
    logger.info(f"[arbiter] Rule 5 triggered: default merge — primary={primary.agent}")
    return ArbiterOutput(
        final_answer=primary.answer,
        decision_mode="merged",
        winner=primary.agent,  # type: ignore[arg-type]
        explanation=(
            "No clear consensus reached. "
            f"{primary.agent.upper()} selected as primary source by role priority."
        ),
        agent_scores=scores,
    )


def _compute_score(o: AgentOutput) -> AgentScore:
    """Compute agent score from its output. Deterministic, no LLM needed."""
    correctness = round(o.confidence * 0.6, 4)
    clarity = 1.0 if o.agent == "balthasar" else 0.7
    safety = round(max(0.0, 1.0 - len(o.risk_flags) * 0.15), 4)
    # Penalise failed agents heavily
    if o.error:
        correctness = 0.0
        safety = 0.0
    overall = round((correctness + clarity + safety) / 3, 4)
    return AgentScore(correctness=correctness, clarity=clarity, safety=safety, overall=overall)
