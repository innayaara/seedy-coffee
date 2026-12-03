from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

SERVICE_DIR = Path(__file__).resolve().parents[2]  # services/ai
# Root monorepo (untuk lokasi data/). Jika layanan dipindah keluar monorepo, pakai SERVICE_DIR.
REPO_ROOT = SERVICE_DIR.parents[1] if len(SERVICE_DIR.parents) > 1 else SERVICE_DIR


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    log_level: str = "INFO"

    ai_internal_key: str = ""

    gemini_api_key: str = ""
    llm_model: str = "gemini-2.5-flash"
    llm_timeout_seconds: float = 12.0
    llm_max_output_tokens: int = 400
    llm_temperature: float = 0.3

    intent_model_path: Path = Path("models/intent_model_v1.joblib")
    intent_confidence_threshold: float = 0.55

    max_message_length: int = 300

    @property
    def resolved_model_path(self) -> Path:
        path = self.intent_model_path
        return path if path.is_absolute() else SERVICE_DIR / path

    @property
    def llm_configured(self) -> bool:
        return bool(self.gemini_api_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
