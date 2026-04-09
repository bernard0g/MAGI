"""Persistence layer: Settings key/value store backed by DB."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from models.setting import Setting


_DEFAULTS: dict[str, Any] = {
    "routing_mode": "ollama",
    "ollama_mode": "local",
    "model_melchior": "minimax-m2.7:cloud",
    "model_balthasar": "minimax-m2.7:cloud",
    "model_casper": "minimax-m2.7:cloud",
}


async def get_all(db: AsyncSession) -> dict[str, Any]:
    """Return all settings as a dict, falling back to defaults for missing keys."""
    result = await db.execute(select(Setting))
    rows = {row.key: json.loads(row.value) for row in result.scalars().all()}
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
