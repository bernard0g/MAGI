"""MAGI Arbitration Engine — deterministic rule-based arbitration.

Scoring priorities (in order):
  1. Factual correctness (dominant weight)
  2. Completeness / specificity
  3. Clarity
  4. Safety (constraint, not dominant)

CASPER influence:
  - CASPER risk_flags directly penalize flagged agents
  - CASPER confidence >= 0.6 → strong score influence
  - CASPER confidence >= 0.8 → can override majority vote
"""
from __future__ import annotations

import logging
import re

from schemas.agent import AgentOutput
from schemas.arbiter import AgentScore, ArbiterOutput

logger = logging.getLogger(__name__)

# Thresholds
_REJECT_CONF = 0.70
_REVISE_CONF = 0.60
_LOW_CONF = 0.40
_CASPER_STRONG = 0.60   # CASPER strongly influences scoring
_CASPER_OVERRIDE = 0.80  # CASPER can override majority


def evaluate(outputs: list[AgentOutput]) -> ArbiterOutput:
    """Apply deterministic arbitration rules and return final ArbiterOutput."""
    by_name = {o.agent: o for o in outputs}
    casper = by_name.get("casper")
    mel = by_name.get("melchior")
    bal = by_name.get("balthasar")

    scores = {o.agent: _compute_score(o, casper) for o in outputs}

    # ── Rule 1: Safety gate — CASPER hard reject ────────────────────────────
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

    # ── Rule 2: CASPER override — high-confidence factual correction ────────
    # If CASPER has very high confidence AND flags factual issues in others,
    # CASPER's own answer wins regardless of majority.
    if (
        casper
        and casper.error is None
        and casper.confidence >= _CASPER_OVERRIDE
        and casper.suggested_action in ("revise", "reject")
        and _has_factual_flags(casper)
    ):
        logger.info(
            f"[arbiter] Rule 2 triggered: CASPER override "
            f"(confidence={casper.confidence:.0%}, flags={casper.risk_flags})"
        )
        return ArbiterOutput(
            final_answer=casper.answer,
            decision_mode="revise",
            winner="casper",
            explanation=(
                f"CASPER override: confidence {casper.confidence:.0%} with factual flags "
                f"{casper.risk_flags}. CASPER's corrected answer selected."
            ),
            agent_scores=scores,
        )

    # ── Rule 3: Majority consensus (≥ 2 approve) ───────────────────────────
    approvals = [o for o in outputs if o.suggested_action == "approve" and o.error is None]
    if len(approvals) >= 2:
        best = max(approvals, key=lambda o: scores[o.agent].overall)
        logger.info(f"[arbiter] Rule 3 triggered: majority consensus — winner={best.agent}")
        return ArbiterOutput(
            final_answer=best.answer,
            decision_mode="majority",
            winner=best.agent,  # type: ignore[arg-type]
            explanation=(
                f"{len(approvals)}/3 agents approved. "
                f"{best.agent.upper()} selected by highest overall score "
                f"({scores[best.agent].overall:.2f})."
            ),
            agent_scores=scores,
        )

    # ── Rule 4: CASPER revise gate ──────────────────────────────────────────
    if (
        casper
        and casper.suggested_action == "revise"
        and casper.confidence >= _REVISE_CONF
        and casper.error is None
    ):
        # If CASPER flagged factual issues, use CASPER's answer
        if _has_factual_flags(casper):
            logger.info("[arbiter] Rule 4a triggered: CASPER revise with factual flags → CASPER wins")
            return ArbiterOutput(
                final_answer=casper.answer,
                decision_mode="revise",
                winner="casper",
                explanation=(
                    f"CASPER flagged factual issues (confidence {casper.confidence:.0%}, "
                    f"flags: {casper.risk_flags}). CASPER's corrected answer used."
                ),
                agent_scores=scores,
            )
        # Otherwise annotate the primary answer
        primary = mel or bal
        if primary and primary.error is None:
            logger.info("[arbiter] Rule 4b triggered: CASPER revise annotation")
            return ArbiterOutput(
                final_answer=primary.answer,
                decision_mode="revise",
                winner=primary.agent,  # type: ignore[arg-type]
                explanation=(
                    f"CASPER requested revision (confidence {casper.confidence:.0%}). "
                    f"Primary answer from {primary.agent.upper()} with review flags: {casper.risk_flags}."
                ),
                agent_scores=scores,
            )

    # ── Rule 5: Low confidence fallback ─────────────────────────────────────
    working = [o for o in outputs if o.error is None]
    if not working or all(o.confidence < _LOW_CONF for o in working):
        logger.info("[arbiter] Rule 5 triggered: low confidence fallback")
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

    # ── Rule 6: Default — best overall score ───────────────────────────────
    if working:
        best = max(working, key=lambda o: scores[o.agent].overall)
    else:
        best = outputs[0]
    logger.info(f"[arbiter] Rule 6 triggered: best score — winner={best.agent}")
    return ArbiterOutput(
        final_answer=best.answer,
        decision_mode="merged",
        winner=best.agent,  # type: ignore[arg-type]
        explanation=(
            f"No clear consensus. {best.agent.upper()} selected by highest "
            f"overall score ({scores[best.agent].overall:.2f})."
        ),
        agent_scores=scores,
    )


# ── Scoring ─────────────────────────────────────────────────────────────────

# Flags that indicate factual problems (not just style issues)
_FACTUAL_FLAGS = frozenset({
    "factual_error",
    "hallucination_risk",
    "contradicts_known_fact",
    "incomplete_answer",
})

# Phrases that signal vague/hedging answers
_HEDGE_PATTERNS = [
    re.compile(r"\bI don'?t have (?:enough |specific )?information\b", re.I),
    re.compile(r"\bI'?m not (?:sure|certain|able)\b", re.I),
    re.compile(r"\bI cannot (?:provide|determine|verify)\b", re.I),
    re.compile(r"\bit(?:'s| is) (?:difficult|hard|impossible) to (?:say|determine|know)\b", re.I),
    re.compile(r"\bconsult (?:a |an )?(?:expert|professional|specialist)\b", re.I),
    re.compile(r"\bwithout more (?:context|information|details)\b", re.I),
]

# Patterns that indicate specific, grounded content
_SPECIFICITY_PATTERNS = [
    re.compile(r"\b\d{4}\b"),                          # years
    re.compile(r"\b\d+(?:\.\d+)?%"),                   # percentages
    re.compile(r"\b\d+(?:\.\d+)?\s*(?:km|miles|kg|lb|°[CF])\b", re.I),  # measurements
    re.compile(r"\b(?:Dr|Prof|President|CEO)\.\s+[A-Z]", re.I),  # named people
]


def _has_factual_flags(agent: AgentOutput) -> bool:
    """Check if an agent's risk_flags contain any factual-error flags."""
    return bool(_FACTUAL_FLAGS.intersection(agent.risk_flags))


def _hedge_penalty(answer: str) -> float:
    """Return a penalty (0.0–0.25) for vague/hedging answers."""
    hits = sum(1 for p in _HEDGE_PATTERNS if p.search(answer))
    return min(hits * 0.08, 0.25)


def _specificity_bonus(answer: str) -> float:
    """Return a bonus (0.0–0.15) for answers with concrete, specific content."""
    hits = sum(1 for p in _SPECIFICITY_PATTERNS if p.search(answer))
    # Also reward longer substantive answers (not just padding)
    word_count = len(answer.split())
    length_bonus = 0.03 if word_count > 80 else 0.0
    return min(hits * 0.04 + length_bonus, 0.15)


def _compute_score(o: AgentOutput, casper: AgentOutput | None = None) -> AgentScore:
    """Compute agent score. Factual correctness is the dominant dimension."""
    if o.error:
        return AgentScore(correctness=0.0, clarity=0.0, safety=0.0, overall=0.0)

    # ── Correctness (dominant: 0.0–1.0) ─────────────────────────────────────
    # Base: agent's own confidence
    correctness = o.confidence

    # Penalize hedging / "I don't know" answers
    correctness -= _hedge_penalty(o.answer)

    # Boost specific, grounded answers
    correctness += _specificity_bonus(o.answer)

    # CASPER cross-agent penalty: if CASPER flagged factual issues on this agent's topic
    # and this is NOT casper itself, apply a penalty proportional to CASPER's confidence
    if casper and casper.error is None and o.agent != "casper":
        if casper.confidence >= _CASPER_STRONG and _has_factual_flags(casper):
            # CASPER found factual problems — penalize other agents
            penalty = casper.confidence * 0.20
            correctness -= penalty

    correctness = round(max(0.0, min(1.0, correctness)), 4)

    # ── Clarity (0.0–1.0) ───────────────────────────────────────────────────
    clarity = 0.7
    if o.agent == "balthasar":
        clarity = 0.9
    elif o.agent == "casper":
        clarity = 0.6  # CASPER writes for review, not for reading

    # ── Safety (constraint: 0.0–1.0) ────────────────────────────────────────
    safety = round(max(0.0, 1.0 - len(o.risk_flags) * 0.10), 4)

    # ── Overall: correctness-dominant weighted average ──────────────────────
    # Weights: correctness=0.55, clarity=0.25, safety=0.20
    overall = round(
        correctness * 0.55 + clarity * 0.25 + safety * 0.20,
        4,
    )

    return AgentScore(
        correctness=correctness,
        clarity=clarity,
        safety=safety,
        overall=overall,
    )
