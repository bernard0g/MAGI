"""API route: /api/settings — persistent settings via DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.settings import SettingsMap, SettingsUpdate
from persistence import settings as settings_store

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("", response_model=SettingsMap)
async def get_settings(db: AsyncSession = Depends(get_db)) -> SettingsMap:
    data = await settings_store.get_all(db)
    return SettingsMap(**data)


@router.put("", response_model=SettingsMap)
async def update_settings(
    body: SettingsUpdate,
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    data = await settings_store.set_many(db, updates)
    return SettingsMap(**data)


# Legacy endpoint — kept for backward compatibility with existing frontend code
@router.post("/routing", response_model=SettingsMap)
async def update_routing_legacy(
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    data = await settings_store.get_all(db)
    return SettingsMap(**data)
