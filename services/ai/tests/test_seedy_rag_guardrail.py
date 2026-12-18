import asyncio

import pytest

from app.schemas.chat import ChatRequest
from app.services.chat_orchestrator import ChatOrchestrator
from app.services.intent_service import IntentService
from app.services.llm_client import LLMError
from app.core.config import SERVICE_DIR

MODEL = SERVICE_DIR / "models" / "intent_model_v1.joblib"

pytestmark = pytest.mark.skipif(not MODEL.exists(), reason="model belum dilatih: python -m app.ml.train")

class FakeLLM:
    def __init__(self, reply=None, error=False):
        self.reply, self.error, self.prompts = reply, error, []
    async def generate(self, system_instruction, prompt):
        self.prompts.append(prompt)
        if self.error:
            raise LLMError("boom")
        return self.reply

@pytest.fixture(scope="module")
def classifier():
    svc = IntentService()
    svc.load(MODEL)
    return svc

def run(orch, message, context, **kw):
    return asyncio.run(orch.handle(ChatRequest(message=message, context=context, **kw)))

def make(classifier, llm, threshold=0.4):
    return ChatOrchestrator(classifier=classifier, llm=llm, confidence_threshold=threshold)

def test_greeting_uses_template_without_llm(classifier, context):
    llm = FakeLLM("x")
    r = run(make(classifier, llm), "halo kak", context)
    assert r.source == "template" and not llm.prompts

def test_llm_reply_passes_when_prices_grounded(classifier, context):
    r = run(make(classifier, FakeLLM("Kopi Susu Rp 18.000.")), "harga kopi susu berapa", context)
    assert r.source == "llm" and "18.000" in r.reply

def test_invented_price_is_replaced_by_fallback(classifier, context):
    r = run(make(classifier, FakeLLM("Kopi Susu Rp 30.000.")), "harga kopi susu berapa", context)
    assert r.source == "fallback" and "30.000" not in r.reply

def test_llm_error_gives_fallback(classifier, context):
    r = run(make(classifier, FakeLLM(error=True)), "harga kopi susu berapa", context)
    assert r.source == "fallback"

def test_prompt_contains_relevant_menu_only_when_many(classifier, context):
    llm = FakeLLM("Matcha Latte Rp 25.000.")
    run(make(classifier, llm), "harga matcha latte berapa", context)
    assert "Matcha Latte" in llm.prompts[0]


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
