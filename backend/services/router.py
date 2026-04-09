"""Execution-mode router — decides fast path (single agent) vs full pipeline."""
from __future__ import annotations

import re

# ── Keyword / pattern sets ────────────────────────────────────────────────────

# Simple greetings and small-talk → fast path
_GREETING_PATTERNS = [
    re.compile(r"^(hi|hello|hey|sup|yo|howdy|greetings)\b", re.I),
    re.compile(r"^good\s+(morning|afternoon|evening|night)\b", re.I),
    re.compile(r"^thanks?\b", re.I),
    re.compile(r"^(bye|goodbye|see\s+you)\b", re.I),
]

# Direct factual / lookup queries → fast path
_SIMPLE_QUERY_PATTERNS = [
    re.compile(r"^what\s+(is|are|was|were)\s+", re.I),
    re.compile(r"^who\s+(is|are|was|were)\s+", re.I),
    re.compile(r"^when\s+(is|was|did)\s+", re.I),
    re.compile(r"^where\s+(is|are|was)\s+", re.I),
    re.compile(r"^define\s+", re.I),
    re.compile(r"^how\s+old\s+", re.I),
    re.compile(r"^(translate|convert)\s+", re.I),
]

# Complexity signals → full pipeline
_COMPLEX_KEYWORDS = frozenset({
    "compare", "contrast", "analyze", "evaluate", "debate",
    "pros and cons", "trade-offs", "tradeoffs", "implications",
    "ethical", "moral", "controversial", "opinion",
    "should i", "should we", "is it better",
    "explain in detail", "deep dive", "comprehensive",
    "strategy", "plan", "design", "architecture",
    "security", "risk", "safety", "legal",
})

# Multi-part indicators
_MULTI_PART_PATTERN = re.compile(
    r"(\d+\.\s)|(^-\s)|(\band\b.*\band\b)|(firstly|secondly|finally)",
    re.I | re.M,
)

# Word-count thresholds
_SHORT_THRESHOLD = 12   # prompts ≤ 12 words are likely simple
_LONG_THRESHOLD = 60    # prompts > 60 words are likely complex


def decide_execution_mode(prompt: str) -> str:
    """Return ``"fast"`` for single-agent routing or ``"full"`` for the 3-agent pipeline.

    The decision is deterministic and based on:
    1. Greeting / small-talk detection
    2. Simple factual query patterns
    3. Complexity keyword matching
    4. Multi-part structure detection
    5. Prompt length heuristics
    """
    stripped = prompt.strip()
    if not stripped:
        return "fast"

    # ── 1. Greetings → fast ───────────────────────────────────────────────
    for pat in _GREETING_PATTERNS:
        if pat.search(stripped):
            return "fast"

    lower = stripped.lower()
    word_count = len(stripped.split())

    # ── 2. Complexity keywords → full ─────────────────────────────────────
    for kw in _COMPLEX_KEYWORDS:
        if kw in lower:
            return "full"

    # ── 3. Multi-part structure → full ────────────────────────────────────
    if _MULTI_PART_PATTERN.search(stripped):
        return "full"

    # ── 4. Question marks — multiple questions → full ─────────────────────
    if stripped.count("?") > 1:
        return "full"

    # ── 5. Long prompts → full ────────────────────────────────────────────
    if word_count > _LONG_THRESHOLD:
        return "full"

    # ── 6. Simple query patterns + short → fast ───────────────────────────
    if word_count <= _SHORT_THRESHOLD:
        for pat in _SIMPLE_QUERY_PATTERNS:
            if pat.search(stripped):
                return "fast"

    # ── 7. Short prompts without complexity signals → fast ────────────────
    if word_count <= _SHORT_THRESHOLD:
        return "fast"

    # ── Default: full pipeline ────────────────────────────────────────────
    return "full"
