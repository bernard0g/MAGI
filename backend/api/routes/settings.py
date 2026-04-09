"""API route: /api/settings — persistent settings via DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings as app_config
from database import get_db
from schemas.settings import SettingsMap, SettingsUpdate
from persistence import settings as settings_store

router = APIRouter(prefix="/api/settings", tags=["settings"])


def _inject_computed(data: dict) -> dict:
    """Add read-only computed fields that the frontend needs but are not persisted."""
    ollama_mode = data.get("ollama_mode", "local")
    data["api_key_configured"] = app_config.api_key_configured
    data["effective_ollama_host"] = (
        app_config.ollama_cloud_url if ollama_mode == "cloud"
        else app_config.ollama_base_url
    )
    return data


@router.get("", response_model=SettingsMap)
async def get_settings(db: AsyncSession = Depends(get_db)) -> SettingsMap:
    data = await settings_store.get_all(db)
    return SettingsMap(**_inject_computed(data))


@router.put("", response_model=SettingsMap)
async def update_settings(
    body: SettingsUpdate,
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    data = await settings_store.set_many(db, updates)
    return SettingsMap(**_inject_computed(data))


# Legacy endpoint — kept for backward compatibility with existing frontend code
@router.post("/routing", response_model=SettingsMap)
async def update_routing_legacy(
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    data = await settings_store.get_all(db)
    return SettingsMap(**_inject_computed(data))
