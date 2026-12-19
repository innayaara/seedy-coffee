import os

# Harus di-set SEBELUM modul app diimpor (Settings dibaca dari environment).
os.environ["AI_INTERNAL_KEY"] = "test-key"
os.environ["GEMINI_API_KEY"] = ""
os.environ["LLM_PROVIDER"] = "gemini"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.api.deps import get_orchestrator  # noqa: E402
from app.main import create_app  # noqa: E402
from app.services.chat_orchestrator import ChatOrchestrator  # noqa: E402
from app.services.intent_service import IntentPrediction  # noqa: E402
from app.services.llm_client import LLMError  # noqa: E402

HEADERS = {"X-Internal-Key": "test-key"}


class FakeClassifier:
    """Classifier palsu: mengembalikan prediksi yang sudah ditentukan test."""

    def __init__(self, intent: str = "tanya_menu", confidence: float = 0.9, loaded: bool = True):
        self._prediction = IntentPrediction(intent, confidence)
        self._loaded = loaded

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def predict(self, text: str) -> IntentPrediction:
        return self._prediction


class FakeLLM:
    def __init__(self, reply: str = "jawaban dari llm", fail: bool = False):
        self.reply = reply
        self.fail = fail
        self.calls: list[tuple[str, str]] = []

    async def generate(self, system_instruction: str, prompt: str) -> str:
        self.calls.append((system_instruction, prompt))
        if self.fail:
            raise LLMError("gagal")
        return self.reply


def make_orchestrator(classifier=None, llm=None, threshold: float = 0.55) -> ChatOrchestrator:
    return ChatOrchestrator(
        classifier=classifier or FakeClassifier(),
        llm=llm or FakeLLM(),
        confidence_threshold=threshold,
    )


@pytest.fixture
def client_factory():
    """Membuat TestClient dengan orchestrator palsu (tanpa model & tanpa panggilan Gemini)."""

    def _make(orchestrator: ChatOrchestrator) -> TestClient:
        app = create_app()
        app.dependency_overrides[get_orchestrator] = lambda: orchestrator
        return TestClient(app)

    return _make


@pytest.fixture
def valid_payload() -> dict:
    return {
        "request_id": "req-1",
        "message": "ada promo apa hari ini?",
        "history": [{"role": "user", "content": "halo"}],
        "context": {
            "business": {"name": "Seedy Coffee", "whatsapp_url": "https://wa.me/620000000000"},
            "menus": [{"name": "Menu Contoh", "category": "Kategori", "price": 10000}],
            "promotions": [],
        },
    }
