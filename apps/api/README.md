# apps/api

Backend Seedy Coffee: Node.js + Express 5 (JavaScript ESM) + Knex + MySQL.

```bash
npm run dev                  # node --watch, http://localhost:3000/api/v1
npm test                     # node:test + supertest (unit + integrasi MySQL, berurutan)
npm run lint
npm run db:create | db:migrate | db:rollback | db:seed | db:reset
npm run user:create -- --name "Nama" --email a@b.com --role staff
```

## Struktur

```
db/            migrations/ (skema), seeds/ (data awal dari data/processed/menu_seed.csv), helpers/
scripts/       create-database.js, create-user.js
src/
  app.js       susunan Express (tanpa listen, agar mudah diuji)
  server.js    listen + graceful shutdown
  config/      env (Joi), db (Knex), logger, cors, constants, caseMappers
  middlewares/ authenticate, authorize, validate, rateLimiter, upload, requestLogger, notFound, errorHandler
  routes/      index.js: memasang semua modul di /api/v1
  modules/     per fitur: routes, controller, service, repository, validator
  utils/       AppError, response, pagination, date, commonValidators
tests/         setup.js + *.test.js
```

Alur: `routes → controller → service → repository → database`. Lihat
[docs/architecture.md](../../docs/architecture.md) untuk batas tanggung jawab tiap layer.

## Pola menambah fitur

1. Tambah/ubah skema lewat migration baru (`npm run db:make nama`).
2. Skema Joi di `*.validator.js`, query di `*.repository.js`, aturan bisnis di `*.service.js`.
3. Controller hanya membaca `req.validated`, memanggil service, dan membalas lewat `utils/response.js`.
4. Perbarui `docs/api/openapi.yaml` dan hapus `x-status: stub` jika endpoint sudah jadi.

Referensi pola lengkap: modul `menus` (baca) dan `auth`.

## Pengujian

`npm test` menjalankan test unit (tanpa database) dan test integrasi di `tests/integration/` yang memakai database
**`seedy_coffee_test`** (dibuat dan dimigrasi otomatis; nama harus berakhiran `_test`, jika tidak test menolak berjalan).
Jika MySQL tidak aktif, test integrasi di-skip dengan peringatan, bukan gagal.

Di setiap file test integrasi, **`./helpers.js` harus menjadi import pertama** (ia memuat `tests/setup.js` yang mengatur env test
sebelum konfigurasi aplikasi dibaca).

## Perilaku penting

- **Waktu**: koneksi MySQL disetel UTC (`timezone: 'Z'` + `SET time_zone = '+00:00'`). Filter tanggal pesanan
  (`dateFrom`/`dateTo`) ditafsirkan pada `APP_TIMEZONE` (default `Asia/Makassar`).
- **Pesanan**: harga dihitung dari database, item menu yang sama digabung, `order_items` menyimpan snapshot nama/harga,
  perubahan status memakai `UPDATE … WHERE status = <status lama>` agar dua staf tidak saling menimpa.
- **Menu**: dihapus secara soft delete (`deleted_at`); riwayat pesanan tetap utuh.
- **Chatbot**: setiap perubahan admin (menu, kategori, promo, info usaha) memanggil `invalidateChatContext()`.
