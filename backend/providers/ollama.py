"""Ollama provider adapter — supports both local and cloud Ollama hosts."""
from __future__ import annotations

import logging

import httpx

from .base import BaseProvider, ChatResult, ProviderUnavailableError

logger = logging.getLogger(__name__)

# Usage metric keys returned by Ollama that we want to preserve
_USAGE_KEYS = (
    "total_duration",
    "load_duration",
    "prompt_eval_count",
    "prompt_eval_duration",
    "eval_count",
    "eval_duration",
)


class OllamaAdapter(BaseProvider):
    """Talks to Ollama's /api/chat endpoint — local or cloud.

    When ``api_key`` is provided the adapter sends an
    ``Authorization: Bearer <key>`` header on every request, which is
    required by the Ollama cloud API (https://ollama.com).
    """
    temperature = 0.3  # class-level so experiments can set it (e.g. 0 for reproducibility)

    def __init__(
        self,
        base_url: str,
        timeout: int = 120,
        api_key: str | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.api_key = api_key or None  # normalise empty string → None

    # ── Internal helpers ──────────────────────────────────────────────────

    def _headers(self) -> dict[str, str]:
        """Build request headers, including auth when an API key is set."""
        headers: dict[str, str] = {}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    # ── Chat ──────────────────────────────────────────────────────────────

    async def chat(self, system: str, user: str, model: str) -> ChatResult:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "stream": False,
            "format": "json",
            "options": {"temperature": self.temperature},
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/chat",
                    json=payload,
                    headers=self._headers(),
                )
                response.raise_for_status()
                data = response.json()

                # Extract Ollama usage/performance metrics when present
                usage = {k: data[k] for k in _USAGE_KEYS if k in data}

                return ChatResult(
                    content=data["message"]["content"],
                    usage=usage,
                )
        except httpx.ConnectError as e:
            raise ProviderUnavailableError(
                f"Ollama unreachable at {self.base_url}: {e}"
            ) from e
        except httpx.TimeoutException as e:
            raise ProviderUnavailableError(
                f"Ollama timed out after {self.timeout}s"
            ) from e
        except httpx.HTTPStatusError as e:
            raise ProviderUnavailableError(
                f"Ollama HTTP error {e.response.status_code}: {e.response.text}"
            ) from e

    # ── Health ────────────────────────────────────────────────────────────

    async def health(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(
                    f"{self.base_url}/api/tags",
                    headers=self._headers(),
                )
                return r.status_code == 200
        except Exception:
            return False

    async def list_models(self) -> list[str]:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                r = await client.get(
                    f"{self.base_url}/api/tags",
                    headers=self._headers(),
                )
                r.raise_for_status()
                return [m["name"] for m in r.json().get("models", [])]
        except Exception:
            return []
