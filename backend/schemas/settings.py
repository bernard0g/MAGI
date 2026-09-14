"""Pydantic schemas for persistent Settings transport."""
from __future__ import annotations
from pydantic import BaseModel


class SettingsMap(BaseModel):
    routing_mode: str = "openrouter"
    ollama_mode: str = "local"
    model_melchior: str = "google/gemini-2.5-flash"
    model_balthasar: str = "google/gemini-2.5-flash"
    model_casper: str = "google/gemini-2.5-flash"
    # Read-only computed fields — injected by the GET handler, not persisted
    api_key_configured: bool = False
    effective_provider: str = "openrouter"
    effective_ollama_host: str = "http://localhost:11434"
    n8n_webhook_configured: bool = False


class SettingsUpdate(BaseModel):
    routing_mode: str | None = None
    ollama_mode: str | None = None
    model_melchior: str | None = None
    model_balthasar: str | None = None
    model_casper: str | None = None
