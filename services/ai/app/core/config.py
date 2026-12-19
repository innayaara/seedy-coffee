from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import AnyHttpUrl, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

SERVICE_DIR = Path(__file__).resolve().parents[2]  # services/ai
# Root monorepo (untuk lokasi data/). Jika layanan dipindah keluar monorepo, pakai SERVICE_DIR.
REPO_ROOT = SERVICE_DIR.parents[1] if len(SERVICE_DIR.parents) > 1 else SERVICE_DIR


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    log_level: str = "INFO"

    ai_internal_key: str = ""

    llm_provider: Literal["gemini", "ollama"] = "gemini"
    gemini_api_key: str = ""
    llm_model: str = "gemini-3.5-flash-lite"
    llm_timeout_seconds: float = Field(default=12.0, gt=0)
    llm_max_output_tokens: int = Field(default=400, gt=0)
    ollama_base_url: AnyHttpUrl = AnyHttpUrl("http://127.0.0.1:11434")
    ollama_model: str = Field(default="qwen2.5:3b", min_length=1)

    intent_model_path: Path = Path("models/intent_model_v1.joblib")
    intent_confidence_threshold: float = 0.55

    rag_mode: Literal["tfidf", "chroma"] = "tfidf"
    chroma_host: str = "127.0.0.1"
    chroma_port: int = Field(default=8001, ge=1, le=65535)
    rag_timeout_seconds: float = Field(default=6.0, gt=0)

    max_message_length: int = 300

    @property
    def resolved_model_path(self) -> Path:
        path = self.intent_model_path
        return path if path.is_absolute() else SERVICE_DIR / path

    @property
    def llm_configured(self) -> bool:
        return self.llm_provider == "ollama" or bool(self.gemini_api_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
