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

    # Ollama — shared
    ollama_timeout: int = 120
    ollama_mode: str = "local"  # "local" or "cloud"

    # Ollama — local
    ollama_base_url: str = "http://localhost:11434"

    # Ollama — cloud
    ollama_cloud_url: str = "https://ollama.com"
    ollama_api_key: str = ""  # Bearer token for cloud API; never exposed to frontend

    # Per-agent model names (used by both local and cloud)
    ollama_model_melchior: str = "minimax-m2.7:cloud"
    ollama_model_balthasar: str = "minimax-m2.7:cloud"
    ollama_model_casper: str = "minimax-m2.7:cloud"

    # OpenClaude (Phase 2)
    openclaude_base_url: str = "http://localhost:4000"
    openclaude_enabled: bool = False

    # Runtime routing (defaults, can be overridden by DB settings)
    routing_mode: str = "ollama"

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
    def api_key_configured(self) -> bool:
        return bool(self.ollama_api_key)


settings = Settings()
