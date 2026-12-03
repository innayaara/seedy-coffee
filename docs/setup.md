# Setup lokal

Prasyarat:

- **Node.js 22 LTS** (minimal 20.19) dan npm
- **Python 3.11+** (untuk AI service)
- **Laragon** (MySQL 8) berjalan di port 3306
- Git dan VS Code

## 1. Install dependency

```bash
# dari root repo
npm run install:all          # root + apps/web + apps/api

cd services/ai
python -m venv .venv
# Windows (PowerShell): .venv\Scripts\Activate.ps1      macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
cd ../..
```

## 2. Siapkan environment

Salin setiap `.env.example` menjadi `.env`:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp services/ai/.env.example services/ai/.env
```

Wajib diisi:

| File               | Variabel          | Keterangan                                                                                                     |
| ------------------ | ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `apps/api/.env`    | `JWT_SECRET`      | String acak >= 32 karakter. Contoh: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `apps/api/.env`    | `AI_INTERNAL_KEY` | Kunci acak; **harus sama** dengan di `services/ai/.env`                                                        |
| `services/ai/.env` | `AI_INTERNAL_KEY` | Sama dengan di atas                                                                                            |
| `services/ai/.env` | `GEMINI_API_KEY`  | Dari Google AI Studio. Boleh kosong selama belum menguji jawaban LLM                                           |

Jika MySQL Laragon memakai password, isi `DB_PASSWORD` di `apps/api/.env`.

## 3. Siapkan database

```bash
npm --prefix apps/api run db:create    # membuat database (utf8mb4)
npm --prefix apps/api run db:migrate   # membuat tabel
npm --prefix apps/api run db:seed      # info usaha placeholder + (opsional) menu dari data/processed/menu_seed.csv
```

Akun admin: isi `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` di `apps/api/.env` lalu
jalankan `db:seed`, atau buat lewat terminal:

```bash
npm --prefix apps/api run user:create -- --name "Nama" --email nama@contoh.com --role admin
```

## 4. Jalankan

```bash
npm run dev        # web (http://localhost:5173) + api (http://localhost:3000)
npm run dev:all    # ditambah AI service (http://127.0.0.1:8000), venv harus aktif
```

Selama AI service belum siap, biarkan `AI_MOCK=true` di `apps/api/.env`: chat dijawab tiruan.
Setelah siap, ubah menjadi `AI_MOCK=false`.

Cek cepat: buka `http://localhost:3000/api/v1/health/db` (harus `"db":"up"`).

## 5. Siapkan gambar

Semua gambar disiapkan tim sendiri; selama belum ada, website menampilkan placeholder netral.
Nama berkas dan path ada di [`apps/web/public/images/README.md`](../apps/web/public/images/README.md).

## 6. Pengujian dan lint

```bash
npm run lint                         # web + api
npm test                             # test api (butuh MySQL) + test web
npm run build                        # build web
cd services/ai && python -m pytest   # test AI service (venv aktif)
cd services/ai && python -m ruff check .
```

**End-to-end di browser** (admin → customer → staf), membutuhkan MySQL berjalan dan Chrome/Edge terpasang:

```bash
npm --prefix e2e install
# Windows (PowerShell): $env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run e2e                          # screenshot tersimpan di e2e-output/screenshots/
```

Skenario memakai database terpisah `seedy_coffee_e2e` dan mematikan semua proses setelah selesai.

## 7. Melatih model intent (setelah dataset siap)

```bash
cd services/ai
python -m app.ml.train       # membaca data/processed/intents_train.csv dan intents_test.csv
python -m app.ml.evaluate
```

Restart AI service agar model baru dimuat. Cek `GET /internal/v1/health` -> `model_loaded: true`.

## Masalah umum

| Gejala                                                             | Penyebab / solusi                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| API langsung berhenti dengan "Konfigurasi environment tidak valid" | `.env` belum dibuat atau `JWT_SECRET`/`AI_INTERNAL_KEY` kurang                 |
| `ECONNREFUSED 127.0.0.1:3306`                                      | MySQL Laragon belum dinyalakan                                                 |
| `db:migrate` gagal "Unknown database"                              | Jalankan `db:create` dulu                                                      |
| Login berhasil tapi langsung logout lagi di dev                    | Akses lewat `http://localhost:5173` (Vite proxy), jangan langsung ke port 3000 |
| Chat selalu membalas "belum paham"                                 | Model belum dilatih / confidence di bawah `INTENT_CONFIDENCE_THRESHOLD`        |
