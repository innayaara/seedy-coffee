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

Sanitasi pesan → klasifikasi intent → `sapaan`/`keluhan`/`di_luar_konteks`/confidence rendah dijawab template
(tanpa LLM) → intent lain: prompt dari konteks relevan → Gemini → jika gagal, jawaban fallback.

## Langkah berikutnya

1. Isi `data/processed/intents_train.csv` dan `intents_test.csv` (Data Science).
2. `python -m app.ml.train` lalu `python -m app.ml.evaluate`; isi `models/model_card.md`.
3. Tentukan `INTENT_CONFIDENCE_THRESHOLD` berdasarkan hasil evaluasi (default 0.55 hanyalah titik awal).
4. Isi `GEMINI_API_KEY` dan cek nama model di `LLM_MODEL` terhadap dokumentasi Gemini terbaru.
5. Ubah `AI_MOCK=false` di `apps/api/.env`.
