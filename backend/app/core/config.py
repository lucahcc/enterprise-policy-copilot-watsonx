from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "enterprise-policy-copilot-watsonx"
    app_env: str = "development"
    api_prefix: str = "/api"
    app_host: str = "127.0.0.1"
    app_port: int = 8000
    log_level: str = "INFO"
    database_url: str = "sqlite:///./enterprise_policy.db"
    allowed_origins: list[str] = Field(default_factory=lambda: ["*"])
    upload_dir: Path = BASE_DIR / "data" / "uploads"
    chroma_dir: Path = BASE_DIR / "data" / "chroma"
    chunk_max_chars: int = 800
    chunk_overlap_chars: int = 120
    rag_top_k: int = 3
    prompt_version: str = "phase1-rag-v1"
    evidence_score_threshold: float = 0.18
    watsonx_url: str | None = None
    watsonx_api_key: str | None = None
    watsonx_project_id: str | None = None
    watsonx_model_id: str = "ibm/granite-13b-chat-v2"
    watsonx_api_version: str = "2023-05-29"
    watsonx_timeout_ms: int = 45000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()