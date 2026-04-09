"""MAGI System — Auto-title generation (M3-S2).

Derives a meaningful conversation title from the first user prompt.
No LLM calls — deterministic, bounded, instantaneous.

Rules:
- Titles are generated from the first user prompt only.
- Never override a manually set title (any title != DEFAULT_TITLE is user-set).
- Titles are truncated cleanly at word boundaries.
- Strip common filler openers so the title is about the *topic*, not the phrasing.
"""
from __future__ import annotations

import re

# The only title value we treat as "not yet set by the user"
DEFAULT_TITLE = "New Conversation"

# Words that carry no topical meaning when they lead a prompt
_FILLER_PREFIXES = re.compile(
    r"^(please\s+|can\s+you\s+|could\s+you\s+|i\s+want\s+(to\s+)?"
    r"|i\s+need\s+(to\s+)?|tell\s+me\s+(about\s+)?|explain\s+(to\s+me\s+)?"
    r"|what\s+is\s+(the\s+)?|what\s+are\s+(the\s+)?|how\s+(do|does|to)\s+)",
    re.IGNORECASE,
)

MAX_TITLE_WORDS = 6
MAX_TITLE_CHARS = 60


def generate_title(prompt: str) -> str:
    """
    Derive a concise, meaningful title from a user prompt.

    Examples:
        "What is the capital of France?"  → "Capital of France"
        "Please explain quantum computing" → "Quantum Computing"
        "My name is NERV Commander"        → "My Name Is NERV Commander"
    """
    # Collapse whitespace
    text = " ".join(prompt.split())

    # Strip leading filler phrases
    text = _FILLER_PREFIXES.sub("", text).strip()

    # Remove trailing punctuation
    text = text.rstrip("?.!")

    # Keep only first MAX_TITLE_WORDS words
    words = text.split()
    title = " ".join(words[:MAX_TITLE_WORDS])

    # Title-case for readability
    title = title.title()

    # Hard truncate at MAX_TITLE_CHARS (shouldn't be needed but safe)
    if len(title) > MAX_TITLE_CHARS:
        title = title[:MAX_TITLE_CHARS].rsplit(" ", 1)[0] + "…"

    return title or DEFAULT_TITLE


def is_default_title(title: str) -> bool:
    """Return True if the title has never been touched by the user."""
    return title.strip() == DEFAULT_TITLE
