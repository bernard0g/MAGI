"""Provider base class — defines the interface all adapters must implement."""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


class ProviderUnavailableError(Exception):
    """Raised when the provider cannot be reached."""


@dataclass
class ChatResult:
    """Wraps provider response: the generated content plus optional usage metrics."""
    content: str
    usage: dict[str, Any] = field(default_factory=dict)
    provider_name: str = ""
    model_used: str = ""


class BaseProvider(ABC):
    @abstractmethod
    async def chat(self, system: str, user: str, model: str) -> ChatResult:
        """Send a chat request and return content + usage metrics."""
        ...

    @abstractmethod
    async def health(self) -> bool:
        """Return True if the provider is reachable."""
        ...
