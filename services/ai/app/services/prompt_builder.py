from functools import lru_cache

from app.core.config import SERVICE_DIR
from app.ml import intents
from app.schemas.chat import ChatContext, ChatRequest, MenuContext
from app.services.retrieval import select_menus

SYSTEM_PROMPT_PATH = SERVICE_DIR / "app" / "prompts" / "system_prompt.md"
MAX_MENUS_IN_PROMPT = 150
HISTORY_IN_PROMPT = 6

_DAY_NAMES = {
    "mon": "Senin",
    "tue": "Selasa",
    "wed": "Rabu",
    "thu": "Kamis",
    "fri": "Jumat",
    "sat": "Sabtu",
    "sun": "Minggu",
}

_MENU_INTENTS = {intents.TANYA_MENU, intents.TANYA_HARGA, intents.TANYA_REKOMENDASI}
# Untuk dua intent ini cukup menu yang relevan dengan pertanyaan (retrieval).
# Rekomendasi tetap menerima seluruh menu agar LLM bisa memilih.
_RETRIEVAL_INTENTS = {intents.TANYA_MENU, intents.TANYA_HARGA}
_BUSINESS_INTENTS = {intents.TANYA_LOKASI, intents.TANYA_JAM_OPERASIONAL, intents.TANYA_CARA_PESAN}


@lru_cache
def load_system_prompt() -> str:
    return SYSTEM_PROMPT_PATH.read_text(encoding="utf-8")


def _rupiah(amount: int) -> str:
    return "Rp " + f"{amount:,}".replace(",", ".")


def format_menus(context: ChatContext, menus: list[MenuContext] | None = None) -> str:
    source = context.menus if menus is None else menus
    available = [m for m in source if m.is_available][:MAX_MENUS_IN_PROMPT]
    if not available:
        return "Daftar menu: (tidak ada data)"
    lines = []
    for menu in available:
        line = f"- {menu.name}"
        if menu.category:
            line += f" [{menu.category}]"
        line += f": {_rupiah(menu.price)}"
        if menu.description:
            line += f". {menu.description}"
        lines.append(line)
    return "Daftar menu yang tersedia:\n" + "\n".join(lines)


def format_promotions(context: ChatContext) -> str:
    if not context.promotions:
        return "Promo aktif: (tidak ada promo aktif saat ini)"
    lines = []
    for promo in context.promotions:
        line = f"- {promo.title} (berlaku {promo.start_date} s/d {promo.end_date})"
        if promo.description:
            line += f": {promo.description}"
        lines.append(line)
    return "Promo aktif:\n" + "\n".join(lines)


def format_business(context: ChatContext) -> str:
    business = context.business
    if business is None:
        return "Info usaha: (tidak ada data)"
    lines = [f"Nama usaha: {business.name or 'Seedy Coffee'}"]
    if business.address:
        lines.append(f"Alamat: {business.address}")
    if business.maps_url:
        lines.append(f"Peta: {business.maps_url}")
    if business.instagram_url:
        lines.append(f"Instagram: {business.instagram_url}")
    if business.operating_hours:
        lines.append("Jam operasional:")
        for item in business.operating_hours:
            day = _DAY_NAMES.get(str(item.get("day")), str(item.get("day")))
            if item.get("isClosed"):
                lines.append(f"- {day}: tutup")
            else:
                lines.append(f"- {day}: {item.get('open', '?')} - {item.get('close', '?')}")
    else:
        lines.append("Jam operasional: (belum diisi)")
    return "\n".join(lines)


def select_context(
    intent: str,
    context: ChatContext,
    message: str = "",
    *,
    retrieved_menus: list[MenuContext] | None = None,
) -> str:
    """Memilih potongan konteks yang relevan dengan intent, supaya prompt tetap ringkas."""
    if intent in _RETRIEVAL_INTENTS and message:
        menus = select_menus(message, context.menus) if retrieved_menus is None else retrieved_menus
        return format_menus(context, menus)
    if intent in _MENU_INTENTS:
        return format_menus(context)
    if intent == intents.TANYA_PROMO:
        return format_promotions(context)
    if intent in _BUSINESS_INTENTS:
        return format_business(context)
    return "(tidak ada data tambahan)"


def build_prompt(
    intent: str,
    request: ChatRequest,
    message: str,
    *,
    use_full_context: bool = False,
    retrieved_menus: list[MenuContext] | None = None,
) -> str:
    """Menyusun prompt pengguna. `message` harus sudah disanitasi (guardrails)."""
    history_lines = [
        f"{'pelanggan' if item.role == 'user' else 'asisten'}: {item.content}"
        for item in request.history[-HISTORY_IN_PROMPT:]
    ]
    history = "\n".join(history_lines) if history_lines else "(belum ada riwayat)"

    context = request.context
    if use_full_context:
        context_text = "\n\n".join(
            (
                format_menus(context, retrieved_menus),
                format_promotions(context),
                format_business(context),
            )
        )
    else:
        context_text = select_context(intent, context, message, retrieved_menus=retrieved_menus)

    return (
        f"<konteks>\n{context_text}\n</konteks>\n\n"
        f"<riwayat>\n{history}\n</riwayat>\n\n"
        f"<pertanyaan_pelanggan>\n{message}\n</pertanyaan_pelanggan>\n\n"
        "Jawab pertanyaan pelanggan hanya berdasarkan <konteks>."
    )
