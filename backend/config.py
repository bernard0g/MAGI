from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Server
    backend_port: int = 8000
    cors_origins: str = "http://localhost:3000"

    # Database
    database_url: str = "postgresql+asyncpg://magi:magi@localhost:5432/magi"
    db_echo: bool = False

    # ── OpenRouter (recommended — cloud, any model) ──────────────────────
    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_default_model: str = "google/gemini-2.5-flash"
    openrouter_timeout: int = 120

    # ── Ollama (optional — local models) ─────────────────────────────────
    ollama_timeout: int = 120
    ollama_mode: str = "local"  # "local" or "cloud"

    # Ollama — local
    ollama_base_url: str = "http://localhost:11434"

    # Ollama — cloud
    ollama_cloud_url: str = "https://ollama.com"
    ollama_api_key: str = ""  # Bearer token for cloud API

    # Per-agent model names
    ollama_model_melchior: str = "llama3.1:8b"
    ollama_model_balthasar: str = "llama3.1:8b"
    ollama_model_casper: str = "llama3.1:8b"

    # Runtime routing: "openrouter" | "ollama"
    routing_mode: str = "openrouter"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    @property
    def ollama_effective_host(self) -> str:
        """Resolve the active Ollama host URL based on mode."""
        if self.ollama_mode == "cloud":
            return self.ollama_cloud_url.rstrip("/")
        return self.ollama_base_url.rstrip("/")

    @property
    def openrouter_key_configured(self) -> bool:
        return bool(self.openrouter_api_key)

    @property
    def api_key_configured(self) -> bool:
        """Legacy compat — True if any provider has a key configured."""
        return self.openrouter_key_configured or bool(self.ollama_api_key)


settings = Settings()
