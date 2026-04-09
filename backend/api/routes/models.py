"""GET /api/models/status — provider/model health check, reads routing from DB."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from config import settings
from database import get_db
from persistence import settings as settings_store
from providers.ollama import OllamaAdapter
from providers.openclaude import OpenClaudeAdapter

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

    # Ollama health — check the currently active host (local or cloud)
    # Resolve API key: DB-stored key takes priority over env
    db_key = await settings_store.get_secret(db, "ollama_api_key")
    if ollama_mode == "cloud":
        base_url = settings.ollama_cloud_url
        api_key = db_key or settings.ollama_api_key or None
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

    # OpenClaude (optional)
    if settings.openclaude_enabled:
        oc = OpenClaudeAdapter(base_url=settings.openclaude_base_url)
        oc_healthy = await oc.health()
        providers.append(
            ProviderStatus(
                name="openclaude",
                status="healthy" if oc_healthy else "unreachable",
                models=[],
            )
        )

    return ModelsStatusResponse(
        providers=providers,
        routing_mode=routing_mode,
        ollama_mode=ollama_mode,
        agent_model_map={
            "melchior": db_settings.get("model_melchior", settings.ollama_model_melchior),
            "balthasar": db_settings.get("model_balthasar", settings.ollama_model_balthasar),
            "casper": db_settings.get("model_casper", settings.ollama_model_casper),
        },
    )
