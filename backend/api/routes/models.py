"""GET /api/models/status — provider/model health check, reads routing from DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings
from database import get_db
from persistence import settings as settings_store
from providers.ollama import OllamaAdapter
from providers.openrouter import OpenRouterAdapter

router = APIRouter(prefix="/api/models", tags=["models"])


class ProviderStatus(BaseModel):
    name: str
    status: str
    models: list[str]


class ModelsStatusResponse(BaseModel):
    providers: list[ProviderStatus]
    routing_mode: str
    ollama_mode: str
    agent_model_map: dict[str, str]


@router.get("/status", response_model=ModelsStatusResponse)
async def models_status(db: AsyncSession = Depends(get_db)) -> ModelsStatusResponse:
    # Load live routing settings from DB (falls back to env defaults)
    db_settings = await settings_store.get_all(db)
    routing_mode = db_settings.get("routing_mode", settings.routing_mode)
    ollama_mode = db_settings.get("ollama_mode", settings.ollama_mode)

    providers: list[ProviderStatus] = []

    # ── OpenRouter health ──────────────────────────────────────────────────
    or_key = await settings_store.get_secret(db, "openrouter_api_key")
    if not or_key:
        or_key = settings.openrouter_api_key
    if or_key:
        or_adapter = OpenRouterAdapter(
            api_key=or_key,
            base_url=settings.openrouter_base_url,
        )
        or_healthy = await or_adapter.health()
        providers.append(
            ProviderStatus(
                name="openrouter",
                status="healthy" if or_healthy else "unreachable",
                models=[],  # model list is fetched via /api/settings/models
            )
        )
    else:
        providers.append(
            ProviderStatus(
                name="openrouter",
                status="no_key",
                models=[],
            )
        )

    # ── Ollama health ──────────────────────────────────────────────────────
    db_ollama_key = await settings_store.get_secret(db, "ollama_api_key")
    if ollama_mode == "cloud":
        base_url = settings.ollama_cloud_url
        api_key = db_ollama_key or settings.ollama_api_key or None
    else:
        base_url = settings.ollama_base_url
        api_key = None

    ollama = OllamaAdapter(base_url=base_url, api_key=api_key)
    ollama_healthy = await ollama.health()
    ollama_models = await ollama.list_models() if ollama_healthy else []
    providers.append(
        ProviderStatus(
            name=f"ollama-{ollama_mode}",
            status="healthy" if ollama_healthy else "unreachable",
            models=ollama_models,
        )
    )

    # Resolve default model based on routing mode
    if routing_mode == "openrouter":
        default_model = settings.openrouter_default_model
    else:
        default_model = settings.ollama_model_melchior

    return ModelsStatusResponse(
        providers=providers,
        routing_mode=routing_mode,
        ollama_mode=ollama_mode,
        agent_model_map={
            "melchior": db_settings.get("model_melchior") or default_model,
            "balthasar": db_settings.get("model_balthasar") or default_model,
            "casper": db_settings.get("model_casper") or default_model,
        },
    )
