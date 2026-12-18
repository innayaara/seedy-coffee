"""Retrieval menu: memilih menu yang paling relevan dengan pertanyaan pelanggan (bagian RAG).

Memakai TF-IDF + cosine similarity (leksikal), jadi tidak butuh API key atau layanan luar dan
selalu tersedia saat LLM gagal. Jika pertanyaan tidak menyebut menu tertentu (mis. "menu apa
saja"), seluruh menu dikembalikan. Pengembangan lanjutan (opsional): ganti scorer dengan
embedding Gemini + vector store tanpa mengubah pemanggil.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.ml.preprocessing import normalize_text
from app.schemas.chat import MenuContext

MIN_SCORE = 0.12
DEFAULT_TOP_K = 6

def _doc(menu: MenuContext) -> str:
    # Nama diulang agar bobotnya lebih besar daripada kategori dan deskripsi
    return normalize_text(f"{menu.name} {menu.name} {menu.category or ''} {menu.description or ''}")

def _key(menus: list[MenuContext]) -> tuple:
    return tuple((m.name, m.category, m.price, m.description, m.is_available) for m in menus)

_CACHE: dict[tuple, tuple[TfidfVectorizer, object]] = {}

def _index_for(menus: list[MenuContext]):
    key = _key(menus)
    if key not in _CACHE:
        if len(_CACHE) >= 8:  # indeks hanya dibangun ulang saat menu berubah; batasi memori
            _CACHE.pop(next(iter(_CACHE)))
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
        matrix = vectorizer.fit_transform([_doc(m) for m in menus])
        _CACHE[key] = (vectorizer, matrix)
    return _CACHE[key]

def select_menus(query: str, menus: list[MenuContext], top_k: int = DEFAULT_TOP_K) -> list[MenuContext]:
    """Menu paling relevan (maks top_k). Jika tidak ada yang cocok, semua menu dikembalikan."""
    available = [m for m in menus if m.is_available]
    if len(available) <= top_k:
        return available
    vectorizer, matrix = _index_for(available)
    scores = cosine_similarity(vectorizer.transform([normalize_text(query)]), matrix)[0]
    ranked = sorted(range(len(available)), key=lambda i: scores[i], reverse=True)
    best = [i for i in ranked[:top_k] if scores[i] >= MIN_SCORE]
    if not best:
        return available
    return [available[i] for i in best]
