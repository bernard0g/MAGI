"""OpenClaude adapter — forwards to its OpenAI-compatible HTTP proxy (Phase 2)."""
from __future__ import annotations

import logging

import httpx

from .base import BaseProvider, ChatResult, ProviderUnavailableError

logger = logging.getLogger(__name__)


class OpenClaudeAdapter(BaseProvider):
    """Talks to OpenClaude's OpenAI-compatible endpoint (localhost:4000/v1)."""

    def __init__(self, base_url: str, timeout: int = 120) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    async def chat(self, system: str, user: str, model: str) -> ChatResult:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": 0.3,
            "response_format": {"type": "json_object"},
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/v1/chat/completions",
                    json=payload,
                    headers={"Content-Type": "application/json"},
                )
                response.raise_for_status()
                data = response.json()

                # Extract OpenAI-style usage if present
                raw_usage = data.get("usage", {})
                usage = {k: v for k, v in raw_usage.items() if v is not None}

                return ChatResult(
                    content=data["choices"][0]["message"]["content"],
                    usage=usage,
                )
        except httpx.ConnectError as e:
            raise ProviderUnavailableError(f"OpenClaude unreachable at {self.base_url}: {e}") from e
        except httpx.TimeoutException:
            raise ProviderUnavailableError(f"OpenClaude timed out after {self.timeout}s")
        except httpx.HTTPStatusError as e:
            raise ProviderUnavailableError(f"OpenClaude HTTP {e.response.status_code}: {e.response.text}") from e

    async def health(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(f"{self.base_url}/v1/models")
                return r.status_code == 200
        except Exception:
            return False
