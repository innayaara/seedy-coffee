"""Memastikan retrieval benar-benar dipakai saat menyusun prompt (bukan hanya modulnya ada)."""
from app.schemas.chat import ChatContext, ChatRequest, MenuContext
from app.services.prompt_builder import build_prompt

NAMES = ["Kopi Susu", "Americano", "Matcha Latte", "Caramel Latte", "Croissant",
         "Cake Coklat", "Es Teh Lemon", "Roti Bakar", "Mocha"]

def _request(message: str) -> ChatRequest:
    menus = [MenuContext(name=n, price=10000 + i * 1000) for i, n in enumerate(NAMES)]
    return ChatRequest(message=message, context=ChatContext(menus=menus))

def test_price_question_only_includes_relevant_menus():
    req = _request("harga matcha latte berapa")
    prompt = build_prompt("tanya_harga", req, req.message)
    assert "Matcha Latte" in prompt
    assert "Es Teh Lemon" not in prompt

def test_generic_menu_question_includes_all_menus():
    req = _request("menu apa saja yang ada")
    prompt = build_prompt("tanya_menu", req, req.message)
    assert all(name in prompt for name in NAMES)

def test_recommendation_always_gets_all_menus():
    req = _request("rekomendasi kopi dong")
    prompt = build_prompt("tanya_rekomendasi", req, req.message)
    assert all(name in prompt for name in NAMES)
