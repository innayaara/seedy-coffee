# services/ai

AI service Asisten Seedy: klasifikasi intent (scikit-learn) + jawaban generatif (Gemini), dibungkus FastAPI.
Layanan **internal**: hanya dipanggil backend Express. Kontrak: [docs/contracts/ai-service-contract.md](../../docs/contracts/ai-service-contract.md).

```bash
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
cp .env.example .env                                   # isi AI_INTERNAL_KEY (dan GEMINI_API_KEY)
python -m uvicorn app.main:app --reload --port 8000    # atau: npm run dev
python -m pytest
python -m ruff check .
```

Dokumentasi interaktif: `http://127.0.0.1:8000/docs` (nonaktif jika `APP_ENV=production`).

## Struktur `app/`

| Folder | Isi |
|---|---|
| `main.py` | Pembuatan FastAPI, load model saat startup, handler error |
| `core/` | `config` (pydantic-settings), `security` (X-Internal-Key), `logging` |
| `api/` | `routes_chat`, `routes_health`, `deps` |
| `schemas/chat.py` | Model Pydantic request/response (sumber kebenaran kontrak) |
| `services/` | `chat_orchestrator`, `intent_service`, `prompt_builder`, `llm_client`, `guardrails` |
| `ml/` | `intents` (daftar intent), `preprocessing`, `train`, `evaluate` |
| `prompts/system_prompt.md` | Instruksi sistem Asisten Seedy |
| `responses/templates.py` | Jawaban template (sapaan, keluhan, di luar konteks, fallback) |

## Alur singkat

Saat model intent tersedia, klasifikasi memilih respons template atau data yang perlu dikirim ke Gemini.
Saat model belum tersedia, sapaan singkat dan keluhan eksplisit tetap ditangani dengan template.
Pesan lain dikirim ke Gemini dengan konteks menu (maksimal 80), promo, dan info usaha.
Jika Gemini gagal, asisten menampilkan jawaban cadangan.

## Aktifkan Gemini

1. Isi `GEMINI_API_KEY` di `services/ai/.env` dan gunakan `LLM_MODEL=gemini-3.5-flash-lite`.
2. Samakan `AI_INTERNAL_KEY` dengan `apps/api/.env`, lalu jalankan FastAPI dari `services/ai`.
3. Set `AI_SERVICE_URL=http://127.0.0.1:8000` dan `AI_MOCK=false` di `apps/api/.env`, lalu restart API.

Setelah dataset siap, jalankan `python -m app.ml.train` dan `python -m app.ml.evaluate`. Tentukan
`INTENT_CONFIDENCE_THRESHOLD` dari hasil evaluasi, lalu restart FastAPI agar model baru dimuat.
