"""Persistence layer: Settings key/value store backed by DB."""
from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from models.setting import Setting

logger = logging.getLogger(__name__)

_DEFAULTS: dict[str, Any] = {
    "routing_mode": "ollama",
    "ollama_mode": "local",
    "model_melchior": "minimax-m2.7:cloud",
    "model_balthasar": "minimax-m2.7:cloud",
    "model_casper": "minimax-m2.7:cloud",
}

# Keys that must NEVER appear in public settings responses
_SECRET_KEYS = frozenset({"ollama_api_key", "openrouter_api_key", "n8n_webhook_url"})


async def get_all(db: AsyncSession) -> dict[str, Any]:
    """Return all settings as a dict, falling back to defaults for missing keys.

    Secret keys are deliberately excluded — use ``has_secret`` to check existence.
    """
    result = await db.execute(select(Setting))
    rows = {
        row.key: json.loads(row.value)
        for row in result.scalars().all()
        if row.key not in _SECRET_KEYS
    }
    return {**_DEFAULTS, **rows}


async def get(db: AsyncSession, key: str) -> Any:
    """Get a single setting value, returns default if not set."""
    result = await db.execute(select(Setting).where(Setting.key == key))
    row = result.scalar_one_or_none()
    if row is None:
        return _DEFAULTS.get(key)
    return json.loads(row.value)


async def set_many(db: AsyncSession, updates: dict[str, Any]) -> dict[str, Any]:
    """Upsert multiple settings in one transaction."""
    for key, value in updates.items():
        result = await db.execute(select(Setting).where(Setting.key == key))
        row = result.scalar_one_or_none()
        if row is None:
            db.add(Setting(key=key, value=json.dumps(value)))
        else:
            row.value = json.dumps(value)
            row.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return await get_all(db)


# ── Secret management ─────────────────────────────────────────────────────

async def set_secret(db: AsyncSession, key: str, value: str) -> None:
    """Store a secret value. The value is JSON-encoded but never exposed via get_all."""
    result = await db.execute(select(Setting).where(Setting.key == key))
    row = result.scalar_one_or_none()
    if row is None:
        db.add(Setting(key=key, value=json.dumps(value)))
    else:
        row.value = json.dumps(value)
        row.updated_at = datetime.now(timezone.utc)
    await db.flush()
    logger.info(f"[settings] Secret '{key}' updated")


async def remove_secret(db: AsyncSession, key: str) -> None:
    """Delete a secret from the database."""
    await db.execute(delete(Setting).where(Setting.key == key))
    await db.flush()
    logger.info(f"[settings] Secret '{key}' removed")


async def has_secret(db: AsyncSession, key: str) -> bool:
    """Check whether a secret exists in the database (without revealing its value)."""
    result = await db.execute(select(Setting.key).where(Setting.key == key))
    return result.scalar_one_or_none() is not None


async def get_secret(db: AsyncSession, key: str) -> str | None:
    """Retrieve a secret value. For internal backend use only — never expose via API."""
    result = await db.execute(select(Setting).where(Setting.key == key))
    row = result.scalar_one_or_none()
    if row is None:
        return None
    return json.loads(row.value)
