"""Provider base class — defines the interface all adapters must implement."""
from __future__ import annotations

from abc import ABC, abstractmethod


class ProviderUnavailableError(Exception):
    """Raised when the provider cannot be reached."""


class BaseProvider(ABC):
    @abstractmethod
    async def chat(self, system: str, user: str, model: str) -> str:
        """Send a chat request and return the raw text content."""
        ...

    @abstractmethod
    async def health(self) -> bool:
        """Return True if the provider is reachable."""
        ...
