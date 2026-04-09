"""Base agent class — handles prompt construction, provider call, JSON parsing, and retry."""
from __future__ import annotations

import json
import logging
import time
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING, Literal

from schemas.agent import AgentOutput, degraded_output
from providers.base import BaseProvider, ChatResult, ProviderUnavailableError

if TYPE_CHECKING:
    pass

logger = logging.getLogger(__name__)

# Injected into every agent prompt to guarantee JSON compliance
JSON_ENFORCEMENT = """
CRITICAL: Your response MUST be ONLY valid JSON — no markdown fences, no commentary before or after.
Start your response directly with { and end with }.
"""


class BaseAgent(ABC):
    agent_name: Literal["melchior", "balthasar", "casper"]

    def __init__(self, provider: BaseProvider, model: str) -> None:
        self.provider = provider
        self.model = model

    @property
    @abstractmethod
    def system_prompt(self) -> str:
        ...

    def _build_system(self) -> str:
        return self.system_prompt.strip() + "\n\n" + JSON_ENFORCEMENT.strip()

    async def run(self, prompt: str) -> AgentOutput:
        start = time.monotonic()
        last_error = ""
        for attempt in range(2):  # 1 retry
            try:
                result: ChatResult = await self.provider.chat(
                    system=self._build_system(),
                    user=prompt,
                    model=self.model,
                )
                output = self._parse(result.content)
                output.duration_ms = int((time.monotonic() - start) * 1000)
                if result.usage:
                    logger.debug(f"[{self.agent_name}] usage: {result.usage}")
                    if "eval_count" in result.usage:
                        output.token_count = result.usage["eval_count"]
                return output
            except ProviderUnavailableError as e:
                raise  # propagate immediately, no retry useful
            except (json.JSONDecodeError, ValueError) as e:
                last_error = str(e)
                logger.warning(f"[{self.agent_name}] JSON parse failed (attempt {attempt+1}): {e}")
                if attempt == 0:
                    continue
        logger.error(f"[{self.agent_name}] Failed after 2 attempts: {last_error}")
        out = degraded_output(self.agent_name, f"JSON parse error: {last_error}")
        out.duration_ms = int((time.monotonic() - start) * 1000)
        return out

    def _parse(self, raw: str) -> AgentOutput:
        raw = raw.strip()
        # Strip markdown fences if present despite instructions
        if raw.startswith("```"):
            lines = raw.splitlines()
            raw = "\n".join(lines[1:-1] if lines[-1] == "```" else lines[1:])
        data = json.loads(raw)
        # Force the correct agent name regardless of what the model says
        data["agent"] = self.agent_name
        # Clamp confidence
        data["confidence"] = max(0.0, min(1.0, float(data.get("confidence", 0.5))))
        return AgentOutput(**data)
