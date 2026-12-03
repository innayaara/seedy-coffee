"""Preprocessing teks. DIPAKAI BERSAMA oleh training (train.py) dan inference (intent_service.py)
agar hasilnya konsisten. Jika diubah, model wajib dilatih ulang."""

import csv
import re
from functools import lru_cache
from pathlib import Path

from app.core.config import REPO_ROOT

SLANG_DICT_PATH = REPO_ROOT / "data" / "dictionary" / "slang_normalization.csv"

_URL_RE = re.compile(r"https?://\S+|www\.\S+")
_NON_WORD_RE = re.compile(r"[^a-z0-9\s]")
_SPACE_RE = re.compile(r"\s+")


@lru_cache
def load_slang_dictionary(path: Path = SLANG_DICT_PATH) -> dict[str, str]:
    """Memuat kamus normalisasi (kolom: slang,baku). Mengembalikan {} jika file belum ada/kosong."""
    if not path.exists():
        return {}
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        return {
            row["slang"].strip().lower(): row["baku"].strip().lower()
            for row in reader
            if row.get("slang") and row.get("baku")
        }


def normalize_text(text: str, slang: dict[str, str] | None = None) -> str:
    """lowercase -> hapus URL -> hapus tanda baca -> normalisasi slang -> rapikan spasi."""
    mapping = load_slang_dictionary() if slang is None else slang

    text = text.lower()
    text = _URL_RE.sub(" ", text)
    text = _NON_WORD_RE.sub(" ", text)
    tokens = [mapping.get(token, token) for token in text.split()]
    return _SPACE_RE.sub(" ", " ".join(tokens)).strip()
