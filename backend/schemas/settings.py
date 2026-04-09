"""Pydantic schemas for persistent Settings transport."""
from __future__ import annotations
from pydantic import BaseModel


class SettingsMap(BaseModel):
    routing_mode: str = "ollama"
    ollama_mode: str = "local"
    model_melchior: str = "minimax-m2.7:cloud"
    model_balthasar: str = "minimax-m2.7:cloud"
    model_casper: str = "minimax-m2.7:cloud"
    # Read-only computed fields — injected by the GET handler, not persisted
    api_key_configured: bool = False
    effective_ollama_host: str = "http://localhost:11434"


class SettingsUpdate(BaseModel):
    routing_mode: str | None = None
    ollama_mode: str | None = None
    model_melchior: str | None = None
    model_balthasar: str | None = None
    model_casper: str | None = None
