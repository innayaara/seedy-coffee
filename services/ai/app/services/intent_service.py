import logging
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

import joblib

from app.ml.intents import UNKNOWN
from app.ml.preprocessing import normalize_text

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class IntentPrediction:
    intent: str
    confidence: float


class IntentClassifier(Protocol):
    """Kontrak yang dipakai orchestrator (memudahkan pembuatan fake saat testing)."""

    @property
    def is_loaded(self) -> bool: ...

    def predict(self, text: str) -> IntentPrediction: ...


class IntentService:
    """Memuat model hasil `app.ml.train` dan memprediksi intent."""

    def __init__(self) -> None:
        self._pipeline = None
        self.version: str | None = None

    @property
    def is_loaded(self) -> bool:
        return self._pipeline is not None

    def load(self, path: Path) -> None:
        if not path.exists():
            logger.warning(
                "Model intent belum ada di %s. Jalankan `python -m app.ml.train` setelah dataset siap.",
                path,
            )
            return
        # File .joblib adalah pickle: hanya muat model dari repo/sumber tepercaya.
        artifact = joblib.load(path)
        self._pipeline = artifact["pipeline"]
        self.version = artifact.get("version")
        logger.info("Model intent %s dimuat dari %s", self.version, path)

    def predict(self, text: str) -> IntentPrediction:
        return self.predict_normalized(normalize_text(text))

    def predict_normalized(self, normalized: str) -> IntentPrediction:
        if self._pipeline is None or not normalized:
            return IntentPrediction(UNKNOWN, 0.0)
        probabilities = self._pipeline.predict_proba([normalized])[0]
        best = int(probabilities.argmax())
        return IntentPrediction(str(self._pipeline.classes_[best]), float(probabilities[best]))
