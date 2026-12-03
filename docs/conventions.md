# Konvensi tim

## Penamaan

| Hal                    | Aturan                                       | Contoh                   |
| ---------------------- | -------------------------------------------- | ------------------------ |
| Folder                 | `kebab-case`                                 | `business-info/`         |
| File backend           | `nama.layer.js`                              | `menus.service.js`       |
| Komponen React         | `PascalCase.tsx`                             | `MenuCard.tsx`           |
| Hook                   | `useXxx.ts`                                  | `useDebounce.ts`         |
| File TS lain           | `camelCase.ts`                               | `apiClient.ts`           |
| Variabel/fungsi        | `camelCase`                                  | `getMenuById`            |
| Konstanta              | `UPPER_SNAKE_CASE`                           | `ORDER_STATUS`           |
| Tabel/kolom DB         | `snake_case`, tabel jamak                    | `order_items.unit_price` |
| JSON API (ke frontend) | `camelCase`                                  | `totalAmount`            |
| JSON AI service        | `snake_case`                                 | `is_available`           |
| Python                 | `snake_case` file/fungsi, `PascalCase` class | `chat_orchestrator.py`   |

## Backend

- **Error**: lempar `AppError` dari service. Jangan membentuk respons error di controller;
  `errorHandler` yang melakukannya. Error tak terduga dibalas `INTERNAL_ERROR` tanpa stack trace.
- **Validasi**: Joi di `*.validator.js` lewat `validate({ body, params, query })`. Hasil bersih ada di
  `req.validated.*`. Joi hanya memeriksa bentuk data; aturan bisnis ada di service.
- **Respons**: selalu lewat `utils/response.js` (`ok`, `created`, `paginated`).
- **Query**: hanya di repository, selalu terparameterisasi (Knex). Jangan menyusun SQL dengan string.
- **Env**: semua variabel dibaca lewat `config/env.js` (tervalidasi). Jangan memakai `process.env` langsung di kode fitur.
- **Log**: pakai `logger`/`req.log` (pino). Jangan log password, token, atau isi cookie.
- **Migration**: jangan edit migration yang sudah di-merge; buat migration baru.

## Frontend

- Data dari API selalu lewat `features/<fitur>/api.ts` + hook TanStack Query di `hooks.ts`. Komponen tidak memanggil `fetch` langsung.
- Setiap tampilan data punya tiga keadaan: loading (`Skeleton`/`Spinner`), error (`ErrorState` dengan tombol coba lagi), kosong (`EmptyState`).
- Mutasi: tampilkan toast sukses/gagal dan nonaktifkan tombol saat submit (cegah pesanan dobel).
- Pesan error untuk pengguna dari `getErrorMessage()` (`lib/errorMessages.ts`).
- Penjagaan route di frontend hanya UX; keamanan sebenarnya di backend.
- Hanya Tailwind CSS. Jangan menambah Bootstrap atau library CSS lain.
- Tampilan data memakai `<AsyncView>`; gambar memakai `<SmartImage>`; tombol bertautan memakai `<LinkButton>`.
- Jangan menaruh data usaha (alamat, jam, harga, promo) di kode; ambil dari API.
- Hati-hati: kelas utilitas seperti `hidden` pada `<Button>`/`<LinkButton>` kalah oleh `inline-flex` bawaan; bungkus dengan elemen lain untuk menyembunyikan tombol.

## Keamanan

- Jangan commit `.env`, API key, atau password. `.env.example` hanya berisi placeholder.
- `GEMINI_API_KEY` hanya ada di `services/ai/.env`.
- Variabel `VITE_*` terlihat publik di browser: jangan taruh rahasia di sana.
- Jika key pernah ter-commit, anggap bocor: cabut dan buat baru.

## Git

- Branch: `main` (stabil, siap demo), `develop` (integrasi), dan branch fitur
  `feat/menu-crud`, `fix/order-total`, `docs/api-contract`.
- Commit memakai Conventional Commits dengan scope: `feat(api): add order creation endpoint`,
  `fix(web): cart total rounding`, `feat(ai): add intent classifier`, `docs(contracts): ...`.
  Scope: `web`, `api`, `ai`, `data`, `docs`, `repo`.
- Semua perubahan lewat Pull Request (template di `.github/pull_request_template.md`), minimal 1 reviewer.
- Perubahan di `docs/contracts/` butuh persetujuan ketiga learning path.

## Dokumentasi API

`docs/api/openapi.yaml` diperbarui di PR yang sama dengan perubahan endpoint. Endpoint yang masih
belum diimplementasi ditandai `x-status: stub`; hapus tanda itu saat fitur selesai.

## Pengujian

- Fitur backend baru: tambahkan test integrasi di `apps/api/tests/integration/` (import `./helpers.js` paling awal).
- Logika murni frontend (format, store, util): test `*.test.ts` di sebelah berkasnya.
- Alur yang melintasi frontend dan backend: tambahkan langkah di `e2e/scenario.mjs`.
