import re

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
