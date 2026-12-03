# Seedy Coffee Website

Website promosi dan menu digital dengan pemesanan mandiri lewat QR Code untuk **Seedy Coffee Samarinda**
(Capstone Asah 2026). Pelanggan memilih menu, memesan dari meja, dan membayar di kasir seperti biasa.
Staf memantau pesanan masuk, admin mengelola menu, promosi, dan info usaha. **Asisten Seedy** (chatbot AI)
menjawab pertanyaan pelanggan.

## Struktur

```
seedy-coffee/
├─ apps/
│  ├─ web/        Frontend: React + Vite + TypeScript + Tailwind CSS
│  └─ api/        Backend: Node.js + Express (JavaScript ESM) + Knex + MySQL
├─ services/
│  └─ ai/         AI service: Python + FastAPI + scikit-learn + Gemini
├─ data/          Dataset, kamus slang, notebook (Data Science)
├─ docs/          Arsitektur, kontrak API / AI / intent, skema DB, konvensi
└─ .github/       CODEOWNERS dan template PR
```

| Area                   | Learning path pemilik   | README                                                |
| ---------------------- | ----------------------- | ----------------------------------------------------- |
| `apps/web`, `apps/api` | AI Full-Stack Developer | [web](apps/web/README.md) · [api](apps/api/README.md) |
| `services/ai`          | Next-Gen AI Engineer    | [ai](services/ai/README.md)                           |
| `data`                 | Data Science Specialist | [data](data/README.md)                                |

## Mulai cepat

Panduan lengkap: [docs/setup.md](docs/setup.md).

```bash
npm run install:all                      # install dependency (root, web, api)
# salin .env.example -> .env di apps/api, apps/web, services/ai lalu isi nilainya
npm --prefix apps/api run db:create
npm --prefix apps/api run db:migrate
npm --prefix apps/api run db:seed
npm run dev                              # web :5173 + api :3000
```

## Status implementasi

Seluruh fitur MVP sisi Full-Stack sudah berfungsi dan terintegrasi (frontend ↔ REST API ↔ MySQL).

| Bagian                                                                                                                                            | Status                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Customer: beranda (hero, menu unggulan, promo, cerita, lokasi), katalog + pencarian + filter, detail menu, keranjang, checkout, pelacakan pesanan | Selesai                                                                                       |
| Pemesanan via QR (`?meja=12` mengisi nomor meja), keranjang tersimpan di perangkat, menu yang kedaluwarsa dibersihkan otomatis                    | Selesai                                                                                       |
| Dashboard staf: papan pesanan (polling 10 detik), ubah status, pembatalan, detail, riwayat dengan filter                                          | Selesai                                                                                       |
| Dashboard admin: menu (CRUD, harga, ketersediaan, upload foto), kategori, promosi, info usaha + jam operasional                                   | Selesai                                                                                       |
| Backend: auth cookie JWT + role, pesanan (harga dari DB, snapshot, transaksi, anti-balapan status), CRUD admin, upload                            | Selesai                                                                                       |
| Asisten Seedy di sisi web dan Express ↔ FastAPI (konteks, handoff WhatsApp, mode `AI_MOCK`)                                                       | Selesai                                                                                       |
| AI service internal (model intent, prompt, Gemini)                                                                                                | Dikerjakan tim AI Engineer; butuh dataset + `GEMINI_API_KEY`                                  |
| **Aset gambar**                                                                                                                                   | Menunggu dari tim: lihat [apps/web/public/images/README.md](apps/web/public/images/README.md) |

### Pengujian

| Jenis                            | Perintah                         | Isi                                                                                                     |
| -------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Unit + integrasi backend (MySQL) | `npm run test:api`               | 62 test: pesanan, CRUD admin, katalog, auth, upload                                                     |
| Unit frontend                    | `npm run test:web`               | 32 test: jam operasional, keranjang, API client, format                                                 |
| **End-to-end di browser**        | `npm run e2e`                    | 68 pemeriksaan: admin mengisi data → customer memesan → staf memproses → customer melacak, plus seluler |
| Lint + build                     | `npm run lint` · `npm run build` |                                                                                                         |

Test integrasi dan E2E memakai database terpisah (`seedy_coffee_test`, `seedy_coffee_e2e`), jadi data pengembangan aman.

## Batasan MVP

- Tidak menggantikan Majoo dan tidak ada integrasi Majoo, GoFood, atau GrabFood.
- Tidak ada pembayaran online; pembayaran tetap di kasir (mis. QRIS).
- Tidak ada membership, poin, atau loyalty.
- Tidak ada generator promosi AI untuk admin.
- Asisten Seedy hanya menjawab pertanyaan; tidak memproses pesanan atau pembayaran.

## Dokumentasi

- [Arsitektur](docs/architecture.md) · [Setup](docs/setup.md) · [Konvensi tim](docs/conventions.md)
- Kontrak: [REST API](docs/api/openapi.yaml) · [AI service](docs/contracts/ai-service-contract.md) · [Taksonomi intent](docs/contracts/intent-taxonomy.md)
- [Skema database](docs/database/schema.md) · [Kamus data](docs/data/data-dictionary.md)
