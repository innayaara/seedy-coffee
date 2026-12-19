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

## Mode retrieval menu

- `RAG_MODE=tfidf` memakai pencarian kata lokal. Ini mode bawaan dan tidak perlu menjalankan ChromaDB.
- `RAG_MODE=chroma` memakai [Gemini Embedding 2](https://ai.google.dev/gemini-api/docs/embeddings) dan
  [ChromaDB](https://cookbook.chromadb.dev/running/running-chroma/). Gemini tetap menyusun jawaban akhir.

Dengan ChromaDB Docker berjalan di port host `8001`, isi `services/ai/.env`:

```env
RAG_MODE=chroma
CHROMA_HOST=127.0.0.1
CHROMA_PORT=8001
RAG_TIMEOUT_SECONDS=6
```

Pasang dependensi terbaru dengan `pip install -r requirements.txt`, isi `GEMINI_API_KEY`, lalu restart
FastAPI. Di Express, gunakan `AI_MOCK=false` dan atur `AI_TIMEOUT_MS` lebih besar dari
`(RAG_TIMEOUT_SECONDS + LLM_TIMEOUT_SECONDS) × 1000` dengan sedikit cadangan. Contohnya `40000`
jika timeout retrieval 6 detik dan timeout Gemini 30 detik.

Indeks dibuat otomatis pada pertanyaan pencarian menu/harga pertama, tanpa seed khusus. Embedding
dibuat dari nama, kategori, dan deskripsi. Saat katalog berubah, hanya teks baru atau berubah yang
diindeks. Pencarian hanya mempertimbangkan menu yang tersedia di snapshot Express. Harga dan
ketersediaan selalu diambil dari snapshot tersebut. Pertanyaan daftar umum tetap memakai katalog
utuh dalam batas prompt. Jika Chroma atau embedding gagal, chatbot kembali ke konteks lokal.

Coba pertanyaan harga yang menyebut satu menu tersedia. Log `Retrieval Chroma memilih ... menu`
menunjukkan retrieval Chroma berhasil, sedangkan `source=llm` menunjukkan jawaban generatif berhasil.

## Model generatif lokal (Ollama)

`LLM_PROVIDER=gemini` memilih Gemini dan merupakan mode bawaan. Untuk memakai SLM lokal, jalankan
server Ollama, pastikan `ollama list` menampilkan model yang dipilih, lalu isi `services/ai/.env`:

```env
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
```

Jika model belum ada, jalankan `ollama pull qwen2.5:3b`. Untuk memuat model sebelum tes web,
jalankan `ollama run qwen2.5:3b "Balas dengan kata siap."`. Setelah mengubah `.env`, restart FastAPI.
Ollama menerima system prompt dan konteks yang sama melalui [`/api/chat`](https://docs.ollama.com/api/chat).
Atur `LLM_TIMEOUT_SECONDS` dan beri cadangan di `AI_TIMEOUT_MS` pada Express, terutama saat Ollama
memuat model pada permintaan pertama. Jika Ollama gagal, chatbot memakai jawaban cadangan.

Mode generatif dan retrieval dipilih secara terpisah. `ollama` + `tfidf` dapat berjalan tanpa API key
Gemini. `ollama` + `chroma` masih memakai Gemini Embedding 2 untuk pencarian, dengan jawaban disusun
Ollama. Untuk demo tim, jalankan Ollama di mesin yang bisa dijangkau FastAPI dan isi URL-nya di
`OLLAMA_BASE_URL`.

## Pelatihan intent

1. Isi `data/processed/intents_train.csv` dan `intents_test.csv` (Data Science).
2. `python -m app.ml.train` lalu `python -m app.ml.evaluate`; isi `models/model_card.md`.
3. Tentukan `INTENT_CONFIDENCE_THRESHOLD` berdasarkan hasil evaluasi (default 0.55 hanyalah titik awal).
4. Isi `GEMINI_API_KEY` dan cek nama model di `LLM_MODEL` terhadap dokumentasi Gemini terbaru.
5. Ubah `AI_MOCK=false` di `apps/api/.env`.
