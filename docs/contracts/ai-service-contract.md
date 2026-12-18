# Kontrak AI service (Express ↔ FastAPI)

Pemilik: AI Engineer. Disetujui Full-Stack. Implementasi sisi Python: `services/ai/app/schemas/chat.py`.
Implementasi sisi Express: `apps/api/src/modules/chatbot/`.

Aturan umum:

- Hanya backend Express yang memanggil FastAPI. Frontend tidak pernah memanggilnya langsung.
- Semua request wajib membawa header `X-Internal-Key` (nilai = `AI_INTERNAL_KEY`, sama di kedua `.env`).
  Tanpa header yang valid, FastAPI membalas `401`. Jika `AI_INTERNAL_KEY` kosong, semua request ditolak.
- Body JSON memakai **snake_case** (konvensi Python). API publik ke frontend memakai camelCase;
  Express yang menerjemahkan.
- FastAPI **tidak mengakses database**. Data menu, promo, dan info usaha dikirim Express di `context`
  (snapshot, di-cache 60 detik di Express).
- Timeout: Express menunggu maksimal `AI_TIMEOUT_MS` (15000). LLM dibatasi `LLM_TIMEOUT_SECONDS` (12)
  supaya FastAPI sempat membalas fallback sebelum Express menyerah.

## POST `/internal/v1/chat`

Request:

```json
{
  "request_id": "b1c2d3",
  "message": "ada promo apa hari ini?",
  "history": [{ "role": "user", "content": "halo" }],
  "context": {
    "business": {
      "name": "...",
      "description": "...",
      "address": "...",
      "maps_url": "...",
      "whatsapp_url": "https://wa.me/62...",
      "instagram_url": "...",
      "operating_hours": [{ "day": "mon", "open": "08:00", "close": "22:00", "isClosed": false }]
    },
    "menus": [
      { "name": "...", "category": "...", "price": 0, "description": "...", "is_available": true }
    ],
    "promotions": [
      { "title": "...", "description": "...", "start_date": "YYYY-MM-DD", "end_date": "YYYY-MM-DD" }
    ]
  }
}
```

| Field                | Aturan                                                                        |
| -------------------- | ----------------------------------------------------------------------------- |
| `request_id`         | Opsional, untuk korelasi log. Express mengisinya dengan request id.           |
| `message`            | Wajib, 1-300 karakter                                                         |
| `history`            | Maksimal 10 item, `role` = `user` \| `assistant`, `content` maks 500 karakter |
| `context.business`   | `null` jika info usaha belum diisi                                            |
| `context.menus`      | Hanya menu yang tersedia, harga dalam rupiah (integer)                        |
| `context.promotions` | Hanya promo yang sedang aktif                                                 |

Respons `200`:

```json
{
  "reply": "Saat ini ...",
  "intent": "tanya_promo",
  "confidence": 0.91,
  "source": "llm",
  "handoff": null
}
```

| Field        | Arti                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `intent`     | Salah satu intent di [intent-taxonomy.md](intent-taxonomy.md), atau `unknown`                   |
| `confidence` | 0.0 - 1.0                                                                                       |
| `source`     | `llm` = dijawab Gemini, `template` = jawaban template, `fallback` = LLM gagal |
| `handoff`    | `null`, atau `{ "type": "whatsapp", "url": "https://wa.me/62..." }` untuk `keluhan`             |

Logika keputusan (urutan):

1. Model belum dimuat → template untuk sapaan singkat atau keluhan eksplisit; selain itu Gemini menerima konteks umum dengan `intent: "unknown"` dan `confidence: 0.0`.
2. `confidence` < `INTENT_CONFIDENCE_THRESHOLD` → template "belum paham", `intent: "unknown"`.
3. `sapaan`, `keluhan`, `di_luar_konteks` → template (keluhan + `handoff` jika ada `whatsapp_url`).
4. Intent lain → panggil LLM dengan konteks yang relevan; gagal/timeout → `fallback`.

## GET `/internal/v1/health`

```json
{ "status": "ok", "model_loaded": true, "model_version": "v1", "llm_configured": true }
```

## Format error

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Request tidak valid", "details": [] } }
```

| HTTP | `code`             | Penyebab                      |
| ---- | ------------------ | ----------------------------- |
| 401  | `UNAUTHORIZED`     | `X-Internal-Key` salah/kosong |
| 422  | `VALIDATION_ERROR` | Body tidak sesuai skema       |
| 5xx  | `INTERNAL_ERROR`   | Bug di AI service             |

Express memetakan semua respons non-2xx, timeout, dan koneksi gagal dari FastAPI menjadi
`503 AI_UNAVAILABLE` ke frontend.

## Mode `AI_MOCK`

Dengan `AI_MOCK=true` di `apps/api/.env`, Express tidak memanggil FastAPI dan membalas
`intent: "mock"`. Dipakai selama AI service belum siap.

## Perubahan kontrak

Ubah dokumen ini dan `schemas/chat.py` dalam **satu PR** yang direview ketiga learning path.
Tambah field baru bersifat opsional agar kompatibel ke belakang.
