"""Daftar intent resmi. Harus sinkron dengan docs/contracts/intent-taxonomy.md."""

SAPAAN = "sapaan"
TANYA_MENU = "tanya_menu"
TANYA_HARGA = "tanya_harga"
TANYA_REKOMENDASI = "tanya_rekomendasi"
TANYA_PROMO = "tanya_promo"
TANYA_LOKASI = "tanya_lokasi"
TANYA_JAM_OPERASIONAL = "tanya_jam_operasional"
TANYA_CARA_PESAN = "tanya_cara_pesan"
KELUHAN = "keluhan"
DI_LUAR_KONTEKS = "di_luar_konteks"

# Intent khusus untuk kondisi: model belum ada atau confidence rendah
UNKNOWN = "unknown"

ALL_INTENTS = [
    SAPAAN,
    TANYA_MENU,
    TANYA_HARGA,
    TANYA_REKOMENDASI,
    TANYA_PROMO,
    TANYA_LOKASI,
    TANYA_JAM_OPERASIONAL,
    TANYA_CARA_PESAN,
    KELUHAN,
    DI_LUAR_KONTEKS,
]

# Dijawab dengan template (tanpa LLM): lebih cepat, murah, dan aman
TEMPLATE_ONLY_INTENTS = {SAPAAN, KELUHAN, DI_LUAR_KONTEKS}

# Dijawab oleh LLM berdasarkan konteks dari Express
LLM_INTENTS = set(ALL_INTENTS) - TEMPLATE_ONLY_INTENTS
