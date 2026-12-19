"""Membuat data latih/uji 10 intent dari dataset Data Science (data/sintetis/pertanyaan_pelanggan.csv).

Dataset DS memakai 5 intent kasar (menu_harga, promo, info_usaha, keluhan_saran, lainnya), sedangkan
model memakai 10 intent di docs/contracts/intent-taxonomy.md. Skrip ini memecah tiap intent kasar
menjadi intent halus dengan aturan kata kunci (lihat RULES). Pembagian train/test MENGIKUTI kolom
`split` dari DS, dan label asli DS disimpan di kolom `intent_ds` untuk evaluasi kasar.

Jalankan dari root repo:
    python scripts/build_intent_dataset_from_ds.py
Data latih = data latih DS + data augmentasi AI Engineer (data/processed/augmentasi_ai.csv, dibuat oleh
scripts/build_synthetic_dataset.py) setelah kalimat yang sama dengan data DS dibuang. Data uji = data uji DS
saja (100% tulisan tangan), tidak pernah ditambah augmentasi.

Output: data/processed/intents_train.csv dan intents_test.csv
        (kolom: text,intent,source,group,intent_ds)
"""
import csv
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "sintetis" / "pertanyaan_pelanggan.csv"
OUT = ROOT / "data" / "processed"

def has(pattern: str, text: str) -> bool:
    return re.search(pattern, text, re.IGNORECASE) is not None

def map_menu_harga(t: str) -> str:
    if has(r"harga|berapa|murah|mahal|kisaran|berapaan", t):
        return "tanya_harga"
    if has(r"rekomendasi|rekomen|cocok|yang enak|paling laris|nggak terlalu pahit|apa lagi", t):
        return "tanya_rekomendasi"
    return "tanya_menu"

def map_info_usaha(t: str) -> str:
    # urutan penting: pesan dibawa pulang tidak boleh tertangkap aturan jam
    if has(r"dibawa pulang|bawa pulang|take", t):
        return "tanya_cara_pesan"
    if has(r"buka|tutup|jam operasional|jam berapa|masih bisa pesan makanan|libur", t):
        return "tanya_jam_operasional"
    if has(r"pesan|bayar|reservasi|struk|nota|antar|diantar|qr|website|gofood|grabfood|cara lihat menu", t):
        return "tanya_cara_pesan"
    return "tanya_lokasi"  # alamat, parkir, fasilitas (wifi, toilet, mushola), kapasitas, info tempat

SAPAAN = (
    r"\b(halo|hai|hallo|permisi|selamat (pagi|siang|sore|malam)|terima kasih|makasih|sampai jumpa|dah ya|apa kabar)\b"
    r"|^(test|sip|ok|oke|baik)\b"
)
MAX_GREETING_WORDS = 5  # sapaan itu singkat; kalimat panjang yang diawali "permisi" bukan sapaan

def map_lainnya(t: str) -> str:
    short = len(re.findall(r"\w+", t)) <= MAX_GREETING_WORDS
    return "sapaan" if short and has(SAPAAN, t.strip()) else "di_luar_konteks"

def map_intent(ds_intent: str, text: str) -> str:
    if ds_intent == "menu_harga":
        return map_menu_harga(text)
    if ds_intent == "info_usaha":
        return map_info_usaha(text)
    if ds_intent == "promo":
        return "tanya_promo"
    if ds_intent == "keluhan_saran":
        return "keluhan"
    if ds_intent == "lainnya":
        return map_lainnya(text)
    raise SystemExit(f"Intent DS tidak dikenal: {ds_intent}")

SOURCE_NAMES = {"ai_manual": "ds_tulis_tangan", "ai_templat": "ds_template", "ai_variasi": "ds_variasi"}

AUG = OUT / "augmentasi_ai.csv"

def norm(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\s]", " ", text.lower())).strip()

def main() -> None:
    if not SRC.exists():
        sys.exit(f"File tidak ditemukan: {SRC}\nSalin folder data/sintetis dari tim Data Science ke data/.")
    rows = {"train": [], "test": []}
    with SRC.open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            text = r["teks"].strip()
            rows[r["split"]].append(
                (text, map_intent(r["intent"], text), SOURCE_NAMES.get(r["sumber"], r["sumber"]),
                 f"ds-{r['id']}", r["intent"])
            )
    if AUG.exists():
        seen = {norm(r[0]) for part in rows.values() for r in part}
        added = 0
        with AUG.open(encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                key = norm(r["text"])
                if key and key not in seen:
                    seen.add(key)
                    rows["train"].append((r["text"], r["intent"], r["source"], r["group"], ""))
                    added += 1
        print("augmentasi ditambahkan ke data latih:", added)
    else:
        print("augmentasi_ai.csv tidak ada: data latih hanya dari DS")
    OUT.mkdir(parents=True, exist_ok=True)
    for name, part in rows.items():
        with (OUT / f"intents_{name}.csv").open("w", encoding="utf-8", newline="") as f:
            w = csv.writer(f)
            w.writerow(["text", "intent", "source", "group", "intent_ds"])
            w.writerows(part)
        print(name, len(part))

if __name__ == "__main__":
    main()
