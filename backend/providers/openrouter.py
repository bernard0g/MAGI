"""OpenRouter provider adapter — access any AI model via openrouter.ai API.

OpenRouter exposes an OpenAI-compatible API that proxies to hundreds of models
(GPT-4o, Claude, Gemini, Llama, Mistral, etc.). A single API key unlocks
everything, removing the need for local GPU hardware.
"""
from __future__ import annotations

import asyncio
import logging
from typing import Any

import httpx

from .base import BaseProvider, ChatResult, ProviderUnavailableError

logger = logging.getLogger(__name__)

# Default endpoint
_DEFAULT_BASE_URL = "https://openrouter.ai/api/v1"

# Retry config for rate-limited requests
_MAX_RETRIES = 2
_RETRY_DELAY_S = 2.0


class OpenRouterAdapter(BaseProvider):
    """Talks to the OpenRouter chat completions endpoint.

    Compatible with any provider that exposes an OpenAI-style
    ``/chat/completions`` endpoint (Together, Groq, local vLLM, etc.).
    """
    temperature = 0.3  # class-level so experiments can set it (e.g. 0 for reproducibility)

    def __init__(
        self,
        api_key: str,
        base_url: str = _DEFAULT_BASE_URL,
        timeout: int = 120,
        site_url: str = "http://localhost:3000",
        site_name: str = "MAGI System",
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.site_url = site_url
        self.site_name = site_name

    # ── Internal helpers ──────────────────────────────────────────────────

    def _headers(self) -> dict[str, str]:
        """Build request headers with auth and OpenRouter metadata."""
        return {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": self.site_url,
            "X-Title": self.site_name,
        }

    # ── Chat ──────────────────────────────────────────────────────────────

    async def chat(self, system: str, user: str, model: str) -> ChatResult:
        payload: dict[str, Any] = {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": self.temperature,
            "response_format": {"type": "json_object"},
        }

        last_error: Exception | None = None

        for attempt in range(_MAX_RETRIES + 1):
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(
                        f"{self.base_url}/chat/completions",
                        json=payload,
                        headers=self._headers(),
                    )

                    # Rate limited — retry with backoff
                    if response.status_code == 429 and attempt < _MAX_RETRIES:
                        retry_after = float(
                            response.headers.get("retry-after", _RETRY_DELAY_S)
                        )
                        logger.warning(
                            f"[openrouter] Rate limited, retrying in {retry_after}s "
                            f"(attempt {attempt + 1}/{_MAX_RETRIES + 1})"
                        )
                        await asyncio.sleep(retry_after)
                        continue

                    response.raise_for_status()
                    data = response.json()

                    # Extract content from OpenAI-style response
                    choices = data.get("choices", [])
                    if not choices:
                        raise ValueError("OpenRouter returned empty choices array")

                    content = choices[0]["message"]["content"]

                    # Extract usage metrics
                    raw_usage = data.get("usage", {})
                    usage: dict[str, Any] = {
                        k: v for k, v in raw_usage.items() if v is not None
                    }

                    # OpenRouter-specific: model actually used (may differ from request)
                    actual_model = data.get("model", model)
                    usage["model_used"] = actual_model

                    return ChatResult(
                        content=content,
                        usage=usage,
                    )

            except httpx.ConnectError as e:
                raise ProviderUnavailableError(
                    f"OpenRouter unreachable at {self.base_url}: {e}"
                ) from e
            except httpx.TimeoutException as e:
                raise ProviderUnavailableError(
                    f"OpenRouter timed out after {self.timeout}s"
                ) from e
            except httpx.HTTPStatusError as e:
                last_error = e
                if attempt < _MAX_RETRIES and e.response.status_code >= 500:
                    logger.warning(
                        f"[openrouter] Server error {e.response.status_code}, "
                        f"retrying (attempt {attempt + 1})"
                    )
                    await asyncio.sleep(_RETRY_DELAY_S)
                    continue
                raise ProviderUnavailableError(
                    f"OpenRouter HTTP {e.response.status_code}: {e.response.text}"
                ) from e

        # Should not reach here, but just in case
        raise ProviderUnavailableError(
            f"OpenRouter failed after {_MAX_RETRIES + 1} attempts: {last_error}"
        )

    # ── Health ────────────────────────────────────────────────────────────

    async def health(self) -> bool:
        """Check if the OpenRouter API is reachable and the key is valid."""
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(
                    f"{self.base_url}/models",
                    headers=self._headers(),
                )
                return r.status_code == 200
        except Exception:
            return False

    # ── Model listing ─────────────────────────────────────────────────────

    async def list_models(self) -> list[dict[str, str]]:
        """Return list of available models with id and name.

        Returns a list of dicts with at minimum:
          {"id": "google/gemini-2.5-flash", "name": "Google: Gemini 2.5 Flash"}
        """
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(
                    f"{self.base_url}/models",
                    headers=self._headers(),
                )
                r.raise_for_status()
                data = r.json()

                models = []
                for m in data.get("data", []):
                    models.append({
                        "id": m.get("id", ""),
                        "name": m.get("name", m.get("id", "")),
                    })

                # Sort by name for UI
                models.sort(key=lambda x: x["name"].lower())
                return models
        except Exception as e:
            logger.warning(f"[openrouter] Failed to list models: {e}")
            return []
