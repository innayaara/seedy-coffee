# Arsitektur

Seedy Coffee Website memakai **monorepo** dengan dua proses aplikasi (frontend + backend Express)
dan satu layanan AI (FastAPI). Bukan microservices: hanya AI service yang dipisah, karena
ekosistem machine learning ada di Python.

```mermaid
flowchart LR
    subgraph Browser
        WEB["Frontend SPA (React + Vite)<br/>/ = pelanggan · /dashboard = staf dan admin"]
    end

    subgraph API["apps/api · Express.js (satu-satunya pintu publik)"]
        MW["Middlewares<br/>cors · helmet · rate limit · auth · validate"]
        MOD["Modules<br/>routes → controller → service → repository"]
        CTX["modul chatbot<br/>context builder + AI client"]
    end

    DB[("MySQL")]

    subgraph AI["services/ai · FastAPI (internal)"]
        ORCH["Chat orchestrator"]
        INTENT["Intent classifier<br/>scikit-learn"]
        LLM["Gemini API"]
    end

    WEB -->|"HTTPS JSON /api/v1<br/>cookie JWT untuk dashboard"| MW
    MW --> MOD
    MOD -->|"Knex + mysql2"| DB
    MOD --> CTX
    CTX -->|"HTTP + X-Internal-Key<br/>pesan + snapshot menu, promo, info usaha"| ORCH
    ORCH --> INTENT
    ORCH -->|"hanya jika intent valid"| LLM
```

## Alur Asisten Seedy

```mermaid
sequenceDiagram
    participant U as Pelanggan
    participant W as Web
    participant E as Express
    participant A as FastAPI
    participant L as Gemini

    U->>W: ketik pertanyaan
    W->>E: POST /api/v1/chat
    E->>E: validasi Joi dan ambil snapshot konteks (cache 60 detik)
    E->>A: POST /internal/v1/chat
    A->>A: preprocess dan klasifikasi intent
    alt keluhan, di luar konteks, atau confidence rendah
        A-->>E: jawaban template tanpa LLM
    else intent valid
        A->>L: prompt dan konteks relevan
        L-->>A: jawaban
        A-->>E: reply, intent, confidence
    end
    E-->>W: reply
```

## Keputusan utama

| Topik          | Keputusan                                                                                                | Alasan                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Struktur repo  | Monorepo sederhana (tanpa Nx/Turborepo)                                                                  | Satu repo untuk tiga learning path, tanpa tooling berat       |
| Backend        | Modular monolith, struktur **per fitur**, tiap fitur berlapis routes → controller → service → repository | Mengurangi konflik merge, tanggung jawab tiap layer jelas     |
| Frontend       | Satu SPA: `/` pelanggan, `/dashboard/*` staf+admin; halaman dashboard di-lazy-load                       | Satu deploy, pelanggan tidak mengunduh kode dashboard         |
| Styling        | Tailwind CSS saja (tanpa Bootstrap)                                                                      | Satu sistem styling, tidak ada bentrok CSS                    |
| Frontend → AI  | Selalu lewat Express                                                                                     | API key, rate limit, dan CORS terpusat                        |
| Data untuk AI  | Express mengirim snapshot konteks; FastAPI tanpa akses DB                                                | AI team bisa kerja tanpa database, satu pemilik akses data    |
| Auth           | JWT di cookie httpOnly (8 jam), tanpa refresh token                                                      | Aman dari XSS, sederhana untuk MVP                            |
| Role           | `users.role` ENUM(`admin`,`staff`)                                                                       | Hanya dua role tetap                                          |
| Status pesanan | Polling 10 detik, bukan WebSocket                                                                        | Cukup untuk skala kedai, jauh lebih sederhana                 |
| Harga          | Dihitung server dari DB, disimpan sebagai snapshot di `order_items`                                      | Frontend tidak bisa memanipulasi harga; riwayat tidak berubah |
| Migrasi DB     | Knex migration                                                                                           | Skema identik di semua mesin anggota tim                      |

## Aliran request (contoh: pelanggan mengirim pesanan)

1. `CheckoutPage` → `createOrder()` (`features/orders/api.ts`) → `apiClient`.
2. `POST /api/v1/orders` → rate limiter → `validate(createOrderBody)`.
3. `orders.controller.create` → `orders.service.create`.
4. Service mengambil menu lewat `menusService`, menghitung total dari harga di DB, membuat `order_code`.
5. `orders.repository` menyimpan `orders` + `order_items` dalam satu transaksi.
6. Respons `201` berenvelope standar; error apa pun dilempar sebagai `AppError` dan dibentuk oleh `errorHandler`.

## Batas tanggung jawab layer (backend)

| Layer        | Tugas                                                        | Tidak boleh                       |
| ------------ | ------------------------------------------------------------ | --------------------------------- |
| Routes       | Memetakan method + path → middleware → controller            | Berisi logika                     |
| Validators   | Skema Joi untuk bentuk data                                  | Cek DB / aturan bisnis            |
| Middlewares  | Hal lintas-fitur: auth, role, rate limit, upload, log, error | Aturan bisnis fitur               |
| Controllers  | Membaca `req`, memanggil service, mengirim respons           | SQL atau hitungan bisnis          |
| Services     | Aturan bisnis                                                | Mengenal `req`/`res`, menulis SQL |
| Repositories | Satu-satunya tempat query Knex                               | Aturan bisnis, format HTTP        |

Arah ketergantungan: `routes → controller → service → repository → database`.
Jika modul A butuh data modul B, A memanggil **service** B, bukan repository B.

## Penyimpangan dari blueprint awal

Perubahan kecil yang dibuat saat implementasi (semua beralasan teknis):

| Blueprint                       | Implementasi                                                 | Alasan                                                    |
| ------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------- |
| `bcrypt`                        | `bcryptjs`                                                   | Tanpa kompilasi native, aman di Windows tanpa build tools |
| `knexSnakeCaseMappers`          | `config/caseMappers.js` buatan sendiri                       | Fungsi itu milik Objection.js, bukan Knex                 |
| `GET /health` mengecek API + DB | `GET /health` (API) dan `GET /health/db` (DB)                | Health dasar tidak bergantung DB, mudah diuji             |
| `POST /auth/logout` butuh login | Logout publik dan idempotent                                 | Sesi kedaluwarsa tetap bisa membersihkan cookie           |
| `JWT_EXPIRES_IN`                | `JWT_EXPIRES_HOURS` (angka)                                  | Masa berlaku cookie dan JWT dihitung dari satu nilai      |
| Modul auth tanpa repository     | Ditambah `auth.repository.js`                                | Konsisten: hanya repository yang menyentuh DB             |
| `utils/asyncHandler.js`         | Tidak dibuat                                                 | Express 5 menangkap error async otomatis                  |
| Tambahan                        | `modules/health`, `db/helpers`, `scripts/create-database.js` | Pendukung setup dan pengujian                             |
