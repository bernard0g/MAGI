"""API route: /api/settings — persistent settings via DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings as app_config
from database import get_db
from providers.openrouter import OpenRouterAdapter
from providers.ollama import OllamaAdapter
from schemas.settings import SettingsMap, SettingsUpdate
from persistence import settings as settings_store

router = APIRouter(prefix="/api/settings", tags=["settings"])


async def _has_effective_api_key(db: AsyncSession, routing_mode: str = "openrouter") -> bool:
    """Check whether an API key is available for the active provider."""
    if routing_mode == "openrouter":
        if await settings_store.has_secret(db, "openrouter_api_key"):
            return True
        return app_config.openrouter_key_configured
    else:
        if await settings_store.has_secret(db, "ollama_api_key"):
            return True
        return bool(app_config.ollama_api_key)


async def _inject_computed(db: AsyncSession, data: dict, api_key_configured: bool) -> dict:
    """Add read-only computed fields that the frontend needs but are not persisted."""
    routing_mode = data.get("routing_mode", "openrouter")
    ollama_mode = data.get("ollama_mode", "local")
    data["api_key_configured"] = api_key_configured
    data["effective_provider"] = routing_mode
    data["effective_ollama_host"] = (
        app_config.ollama_cloud_url if ollama_mode == "cloud"
        else app_config.ollama_base_url
    )
    data["n8n_webhook_configured"] = await settings_store.has_secret(db, "n8n_webhook_url")
    return data


# ── Public settings CRUD ──────────────────────────────────────────────────

@router.get("", response_model=SettingsMap)
async def get_settings(db: AsyncSession = Depends(get_db)) -> SettingsMap:
    data = await settings_store.get_all(db)
    routing_mode = data.get("routing_mode", "openrouter")
    key_exists = await _has_effective_api_key(db, routing_mode)
    return SettingsMap(**(await _inject_computed(db, data, key_exists)))


@router.put("", response_model=SettingsMap)
async def update_settings(
    body: SettingsUpdate,
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    data = await settings_store.set_many(db, updates)
    routing_mode = data.get("routing_mode", "openrouter")
    key_exists = await _has_effective_api_key(db, routing_mode)
    return SettingsMap(**(await _inject_computed(db, data, key_exists)))


# ── API key management ────────────────────────────────────────────────────

class SetApiKeyRequest(BaseModel):
    api_key: str
    provider: str = "openrouter"  # "openrouter" or "ollama"


class ApiKeyStatusResponse(BaseModel):
    api_key_configured: bool


@router.put("/api-key", response_model=ApiKeyStatusResponse)
async def set_api_key(
    body: SetApiKeyRequest,
    db: AsyncSession = Depends(get_db),
) -> ApiKeyStatusResponse:
    """Validate the API key against the provider endpoint, then store it."""
    key = body.api_key.strip()
    if not key:
        raise HTTPException(status_code=400, detail="API key cannot be empty")

    # Verify the key actually works before storing
    if body.provider == "openrouter":
        adapter = OpenRouterAdapter(
            api_key=key,
            base_url=app_config.openrouter_base_url,
        )
        db_key_name = "openrouter_api_key"
    else:
        adapter = OllamaAdapter(
            base_url=app_config.ollama_cloud_url,
            api_key=key,
        )
        db_key_name = "ollama_api_key"

    if not await adapter.health():
        raise HTTPException(
            status_code=422,
            detail=f"API key validation failed — could not authenticate with {body.provider}. Check that the key is correct.",
        )

    await settings_store.set_secret(db, db_key_name, key)
    return ApiKeyStatusResponse(api_key_configured=True)


@router.delete("/api-key", response_model=ApiKeyStatusResponse)
async def remove_api_key(
    db: AsyncSession = Depends(get_db),
    provider: str = "openrouter",
) -> ApiKeyStatusResponse:
    """Remove the stored API key for the given provider."""
    db_key_name = "openrouter_api_key" if provider == "openrouter" else "ollama_api_key"
    await settings_store.remove_secret(db, db_key_name)
    # After removing DB key, fall back to env check
    if provider == "openrouter":
        return ApiKeyStatusResponse(api_key_configured=app_config.openrouter_key_configured)
    return ApiKeyStatusResponse(api_key_configured=bool(app_config.ollama_api_key))


# ── Models listing ────────────────────────────────────────────────────────

class ModelEntry(BaseModel):
    id: str
    name: str


@router.get("/models", response_model=list[ModelEntry])
async def list_available_models(
    db: AsyncSession = Depends(get_db),
) -> list[ModelEntry]:
    """Return a list of models available on the active provider."""
    data = await settings_store.get_all(db)
    routing_mode = data.get("routing_mode", "openrouter")

    if routing_mode == "openrouter":
        # Resolve API key
        key = await settings_store.get_secret(db, "openrouter_api_key")
        if not key:
            key = app_config.openrouter_api_key
        if not key:
            return []

        adapter = OpenRouterAdapter(
            api_key=key,
            base_url=app_config.openrouter_base_url,
        )
        raw_models = await adapter.list_models()
        return [ModelEntry(id=m["id"], name=m["name"]) for m in raw_models]
    else:
        # Ollama
        ollama_mode = data.get("ollama_mode", "local")
        if ollama_mode == "cloud":
            base_url = app_config.ollama_cloud_url
            api_key = await settings_store.get_secret(db, "ollama_api_key") or app_config.ollama_api_key or None
        else:
            base_url = app_config.ollama_base_url
            api_key = None

        adapter = OllamaAdapter(base_url=base_url, api_key=api_key)
        model_names = await adapter.list_models()
        return [ModelEntry(id=name, name=name) for name in model_names]


# ── n8n webhook (action layer) ──────────────────────────────────────────────

class SetWebhookRequest(BaseModel):
    webhook_url: str


class WebhookStatusResponse(BaseModel):
    n8n_webhook_configured: bool


@router.put("/n8n-webhook", response_model=WebhookStatusResponse)
async def set_n8n_webhook(
    body: SetWebhookRequest,
    db: AsyncSession = Depends(get_db),
) -> WebhookStatusResponse:
    """Store the n8n webhook URL that approved MAGI runs get dispatched to."""
    url = body.webhook_url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="Webhook URL cannot be empty")
    if not (url.startswith("http://") or url.startswith("https://")):
        raise HTTPException(status_code=400, detail="Webhook URL must start with http:// or https://")
    await settings_store.set_secret(db, "n8n_webhook_url", url)
    return WebhookStatusResponse(n8n_webhook_configured=True)


@router.delete("/n8n-webhook", response_model=WebhookStatusResponse)
async def remove_n8n_webhook(db: AsyncSession = Depends(get_db)) -> WebhookStatusResponse:
    await settings_store.remove_secret(db, "n8n_webhook_url")
    return WebhookStatusResponse(n8n_webhook_configured=False)


# ── Legacy endpoint ───────────────────────────────────────────────────────

@router.post("/routing", response_model=SettingsMap)
async def update_routing_legacy(
    db: AsyncSession = Depends(get_db),
) -> SettingsMap:
    data = await settings_store.get_all(db)
    routing_mode = data.get("routing_mode", "openrouter")
    key_exists = await _has_effective_api_key(db, routing_mode)
    return SettingsMap(**(await _inject_computed(db, data, key_exists)))
