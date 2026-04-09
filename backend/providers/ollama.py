"""Ollama provider adapter."""
from __future__ import annotations

import json
import logging

import httpx

from .base import BaseProvider, ProviderUnavailableError

logger = logging.getLogger(__name__)


class OllamaAdapter(BaseProvider):
    def __init__(self, base_url: str, timeout: int = 120) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    async def chat(self, system: str, user: str, model: str) -> str:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "stream": False,
            "format": "json",
            "options": {"temperature": 0.3},
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/chat",
                    json=payload,
                )
                response.raise_for_status()
                data = response.json()
                return data["message"]["content"]
        except httpx.ConnectError as e:
            raise ProviderUnavailableError(f"Ollama unreachable at {self.base_url}: {e}") from e
        except httpx.TimeoutException as e:
            raise ProviderUnavailableError(f"Ollama timed out after {self.timeout}s") from e
        except httpx.HTTPStatusError as e:
            raise ProviderUnavailableError(f"Ollama HTTP error {e.response.status_code}: {e.response.text}") from e

    async def health(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(f"{self.base_url}/api/tags")
                return r.status_code == 200
        except Exception:
            return False

    async def list_models(self) -> list[str]:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(f"{self.base_url}/api/tags")
                r.raise_for_status()
                return [m["name"] for m in r.json().get("models", [])]
        except Exception:
            return []
