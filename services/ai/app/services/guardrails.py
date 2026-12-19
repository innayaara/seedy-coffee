import re

from app.schemas.chat import ChatContext

_CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
# Cegah pengguna "menutup" tag pembatas di prompt dan menyisipkan instruksi sendiri
_DELIMITER_RE = re.compile(r"</?\s*(konteks|riwayat|pertanyaan_pelanggan)\s*>", re.IGNORECASE)
_SPACE_RE = re.compile(r"\s+")

def sanitize_user_text(text: str, max_length: int) -> str:
    """Membersihkan teks dari pengguna sebelum dipakai di prompt."""
    text = _CONTROL_RE.sub(" ", text)
    text = _DELIMITER_RE.sub(" ", text)
    text = _SPACE_RE.sub(" ", text).strip()
    return text[:max_length]

# --- Validasi harga pada jawaban LLM -------------------------------------------------------
# Bentuk yang dikenali: "Rp 25.000", "Rp25000", "25.000", "25rb", "25 ribu", "25k".
_PRICE_RE = re.compile(
    r"rp\.?\s?(?P<rp>\d{1,3}(?:[.,]\d{3})+|\d+)"
    r"|(?P<dot>\b\d{1,3}(?:\.\d{3})+\b)"
    r"|(?P<k>\b\d+)\s?(?:rb|ribu|k)\b",
    re.IGNORECASE,
)
_MAX_QUANTITY = 20
# Total/jumlah hanya wajar muncul jika pelanggan menanyakannya (angka, "total", "dan", dst.)
_TOTAL_HINT_RE = re.compile(
    r"\b(\d+|dua|tiga|empat|lima|enam|total|totalnya|semua|jumlah|sekalian|plus|dan|sama)\b|\+",
    re.IGNORECASE,
)

def extract_prices(text: str) -> set[int]:
    """Mengambil semua nominal rupiah yang tertulis di teks."""
    found: set[int] = set()
    for m in _PRICE_RE.finditer(text):
        if m.group("rp"):
            found.add(int(re.sub(r"[.,]", "", m.group("rp"))))
        elif m.group("dot"):
            found.add(int(m.group("dot").replace(".", "")))
        elif m.group("k"):
            found.add(int(m.group("k")) * 1000)
    return found

def asks_for_total(message: str) -> bool:
    return bool(_TOTAL_HINT_RE.search(message))

def allowed_prices(context: ChatContext, allow_totals: bool = False) -> set[int]:
    """Harga yang boleh muncul. Selalu: harga menu tersedia dan nominal yang tertulis di promo.
    Jika pelanggan menanyakan total (allow_totals): juga kelipatan harga dan jumlah dua nilai
    dari harga dasar atau kelipatannya (mis. 2 kopi susu + 1 croissant)."""
    base = {m.price for m in context.menus if m.is_available}
    allowed = set(base)
    for promo in context.promotions:
        allowed |= extract_prices(f"{promo.title} {promo.description or ''}")
    if allow_totals:
        multiples = {p * q for p in base for q in range(1, _MAX_QUANTITY + 1)}
        allowed |= multiples
        allowed |= {a + b for a in multiples for b in base | multiples if a + b <= 2_000_000}
    return allowed

def prices_are_grounded(reply: str, context: ChatContext, message: str = "") -> bool:
    """False jika jawaban menyebut harga yang tidak ada di data (indikasi halusinasi).
    message = pertanyaan pelanggan; menentukan apakah total/jumlah boleh disebut."""
    mentioned = extract_prices(reply)
    if not mentioned:
        return True
    return mentioned <= allowed_prices(context, allow_totals=asks_for_total(message))
