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

    # Ollama
    ollama_base_url: str = "http://localhost:11434"
    ollama_model_melchior: str = "minimax-m2.7:cloud"
    ollama_model_balthasar: str = "minimax-m2.7:cloud"
    ollama_model_casper: str = "minimax-m2.7:cloud"
    ollama_timeout: int = 120

    # OpenClaude (Phase 2)
    openclaude_base_url: str = "http://localhost:4000"
    openclaude_enabled: bool = False

    # Runtime routing (defaults, can be overridden by DB settings)
    routing_mode: str = "ollama"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]


settings = Settings()
