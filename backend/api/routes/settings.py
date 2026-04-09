"""API route: /api/settings — persistent settings via DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings as app_config
from database import get_db
from schemas.settings import SettingsMap, SettingsUpdate
from persistence import settings as settings_store

router = APIRouter(prefix="/api/settings", tags=["settings"])

_API_KEY_DB_KEY = "ollama_api_key"


async def _has_effective_api_key(db: AsyncSession) -> bool:
    """Check whether an API key is available from either DB or env."""
    if await settings_store.has_secret(db, _API_KEY_DB_KEY):
        return True
    return app_config.api_key_configured


def _inject_computed(data: dict, api_key_configured: bool) -> dict:
    """Add read-only computed fields that the frontend needs but are not persisted."""
    ollama_mode = data.get("ollama_mode", "local")
    data["api_key_configured"] = api_key_configured
    data["effective_ollama_host"] = (
        app_config.ollama_cloud_url if ollama_mode == "cloud"
        else app_config.ollama_base_url
    )
    return data


# ── Public settings CRUD ──────────────────────────────────────────────────

@router.get("", response_model=SettingsMap)
async def get_settings(db: AsyncSession = Depends(get_db)) -> SettingsMap:
    data = await settings_store.get_all(db)
    key_exists = await _has_effective_api_key(db)
    return SettingsMap(**_inject_computed(data, key_exists))


@router.put("", response_model=SettingsMap)
async def update_settings(
    body: SettingsUpdate,
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    data = await settings_store.set_many(db, updates)
    key_exists = await _has_effective_api_key(db)
    return SettingsMap(**_inject_computed(data, key_exists))


# ── API key management ────────────────────────────────────────────────────

class SetApiKeyRequest(BaseModel):
    api_key: str


class ApiKeyStatusResponse(BaseModel):
    api_key_configured: bool


@router.put("/api-key", response_model=ApiKeyStatusResponse)
async def set_api_key(
    body: SetApiKeyRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiKeyStatusResponse:
    """Store the Ollama API key. The raw key is never returned after saving."""
    key = body.api_key.strip()
    if not key:
        raise HTTPException(status_code=400, detail="API key cannot be empty")
    await settings_store.set_secret(db, _API_KEY_DB_KEY, key)
    return ApiKeyStatusResponse(api_key_configured=True)


@router.delete("/api-key", response_model=ApiKeyStatusResponse)
async def remove_api_key(
    db: AsyncSession = Depends(get_db),
) -> ApiKeyStatusResponse:
    """Remove the stored Ollama API key."""
    await settings_store.remove_secret(db, _API_KEY_DB_KEY)
    # After removing DB key, fall back to env check
    return ApiKeyStatusResponse(api_key_configured=app_config.api_key_configured)


# ── Legacy endpoint ───────────────────────────────────────────────────────

@router.post("/routing", response_model=SettingsMap)
async def update_routing_legacy(
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    data = await settings_store.get_all(db)
    key_exists = await _has_effective_api_key(db)
    return SettingsMap(**_inject_computed(data, key_exists))
