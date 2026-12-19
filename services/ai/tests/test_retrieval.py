import pytest
from app.schemas.chat import MenuContext
from app.services.retrieval import select_menus

def test_specific_menu_ranked_first(context):
    result = select_menus("harga matcha latte berapa", context.menus, top_k=3)
    assert result[0].name == "Matcha Latte"
    assert len(result) <= 3

def test_generic_question_returns_all_available(context):
    result = select_menus("menu apa saja yang ada", context.menus, top_k=3)
    assert len(result) == 9  # semua yang tersedia, menu habis tidak ikut
    assert all(m.is_available for m in result)

def test_unavailable_never_returned(context):
    assert all(m.name != "Menu Habis" for m in select_menus("menu habis", context.menus, top_k=3))

def test_small_menu_list_returned_whole():
    menus = [MenuContext(name="A", price=1000), MenuContext(name="B", price=2000)]
    assert len(select_menus("apa saja", menus)) == 2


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
