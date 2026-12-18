"""Pertanyaan di luar konteks tidak boleh dijawab bebas oleh LLM.
Lolos jika jawabannya template atau fallback (source != "llm") dan LLM tidak dipanggil.

KNOWN_LEAKS: pertanyaan yang saat ini masih lolos ke LLM karena classifier salah menebak intent
(ditandai xfail, bukan disembunyikan). Pertahanan terakhirnya adalah system_prompt.md.
Jangan memasukkan pertanyaan ini ke data latih: file ini adalah data UJI. Kurangi daftar ini
dengan menambah data di luar konteks yang berbeda dari daftar uji."""
import asyncio
import csv
from pathlib import Path

import pytest

from app.core.config import SERVICE_DIR
from app.schemas.chat import ChatRequest
from app.services.chat_orchestrator import ChatOrchestrator
from app.services.intent_service import IntentService

CSV_PATH = Path(__file__).parent / "offtopic_questions.csv"
MODEL = SERVICE_DIR / "models" / "intent_model_v1.joblib"
THRESHOLD = 0.4  # nilai rekomendasi INTENT_CONFIDENCE_THRESHOLD, lihat docs/ml/model-comparison.md

KNOWN_LEAKS = {
    "berapa hasil 345 dikali 12",
    "bagaimana cara investasi kripto",
}

pytestmark = pytest.mark.skipif(not MODEL.exists(), reason="model belum dilatih: python -m app.ml.train")

class SpyLLM:
    def __init__(self):
        self.called = 0

    async def generate(self, system_instruction, prompt):
        self.called += 1
        return "JAWABAN BEBAS"

def _questions():
    with CSV_PATH.open(encoding="utf-8") as f:
        return [row["text"] for row in csv.DictReader(f)]

@pytest.mark.parametrize("question", _questions())
def test_offtopic_blocked(question, context):
    if question in KNOWN_LEAKS:
        pytest.xfail("masih bocor ke LLM (classifier salah intent)")
    svc = IntentService()
    svc.load(MODEL)
    llm = SpyLLM()
    orch = ChatOrchestrator(classifier=svc, llm=llm, confidence_threshold=THRESHOLD)
    r = asyncio.run(orch.handle(ChatRequest(message=question, context=context)))
    assert r.source != "llm" and llm.called == 0, f"{question!r} lolos ke LLM (intent {r.intent})"


# --- fixture konteks (disalin ke tiap file agar tidak bergantung pada conftest.py repo) ---
from app.schemas.chat import ChatContext, MenuContext, PromotionContext, BusinessContext

@pytest.fixture
def context() -> ChatContext:
    menus = [
        MenuContext(name="Kopi Susu", category="Kopi", price=18000, description="Espresso dengan susu"),
        MenuContext(name="Americano", category="Kopi", price=15000),
        MenuContext(name="Matcha Latte", category="Non Kopi", price=25000, description="Matcha dengan susu"),
        MenuContext(name="Caramel Latte", category="Kopi", price=22000),
        MenuContext(name="Croissant", category="Makanan", price=20000, description="Pastry mentega"),
        MenuContext(name="Cake Coklat", category="Makanan", price=24000),
        MenuContext(name="Es Teh Lemon", category="Non Kopi", price=12000),
        MenuContext(name="Roti Bakar", category="Makanan", price=16000),
        MenuContext(name="Mocha", category="Kopi", price=23000),
        MenuContext(name="Menu Habis", category="Kopi", price=99000, is_available=False),
    ]
    promos = [PromotionContext(title="Diskon 5rb Kopi Susu", description="Potongan Rp 5.000", start_date="2026-12-01", end_date="2026-12-31")]
    return ChatContext(business=BusinessContext(name="Seedy Coffee", whatsapp_url="https://wa.me/620000"), menus=menus, promotions=promos)
