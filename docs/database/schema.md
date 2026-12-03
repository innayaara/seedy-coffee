# Skema database

DBMS: MySQL 8 (Laragon). Dikelola lewat **Knex migration** di `apps/api/db/migrations/`.
Jangan mengubah struktur tabel lewat phpMyAdmin; buat migration baru agar semua anggota tim sama.

Charset database: `utf8mb4` (dibuat oleh `npm run db:create`).

```mermaid
erDiagram
    users ||--o{ orders : "handled_by"
    categories ||--o{ menus : "category_id"
    orders ||--|{ order_items : "order_id"
    menus ||--o{ order_items : "menu_id"

    users { int id PK
            string email UK
            string role }
    categories { int id PK
                 string name UK }
    menus { int id PK
            int category_id FK
            int price
            boolean is_available }
    orders { bigint id PK
             string order_code UK
             string status
             int handled_by FK }
    order_items { bigint id PK
                  bigint order_id FK
                  int menu_id FK }
    promotions { int id PK }
    business_info { tinyint id PK }
```

## Tabel MVP

| Tabel           | Kolom                                                                                                                                                                                                                                                       | Catatan                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `users`         | `id` PK · `name` · `email` UNIQUE · `password_hash` (bcrypt) · `role` ENUM(`admin`,`staff`) · `is_active` · `last_login_at` · `created_at` · `updated_at`                                                                                                   | Role cukup ENUM (hanya dua dan tetap). Akun dibuat lewat seed atau `npm run user:create`.                    |
| `categories`    | `id` PK · `name` UNIQUE · `sort_order` · `is_active` · timestamps                                                                                                                                                                                           | `sort_order` menentukan urutan tampil.                                                                       |
| `menus`         | `id` PK · `category_id` FK→categories (RESTRICT) · `name` · `description` · `price` INT UNSIGNED · `image_url` · `is_available` · `deleted_at` · timestamps                                                                                                 | Harga rupiah penuh tanpa desimal. Soft delete lewat `deleted_at`. Index `(category_id, is_available)`.       |
| `promotions`    | `id` PK · `title` · `description` · `banner_url` · `start_date` DATE · `end_date` DATE · `is_active` · timestamps                                                                                                                                           | Promo hanya informasi (tidak ada potongan harga otomatis). Index `(is_active, start_date, end_date)`.        |
| `business_info` | `id` PK (selalu 1) · `name` · `description` · `address` · `maps_url` · `whatsapp_number` · `instagram_url` · `operating_hours` JSON · `updated_at`                                                                                                          | **Satu baris saja**, dijaga CHECK `id = 1`. `whatsapp_number` format internasional tanpa `+` (mis. `62...`). |
| `orders`        | `id` BIGINT PK · `order_code` UNIQUE · `customer_name` · `customer_phone` NULL · `order_type` ENUM(`dine_in`,`takeaway`) · `table_number` NULL · `notes` NULL · `total_amount` INT UNSIGNED · `status` ENUM · `handled_by` FK→users (SET NULL) · timestamps | Index `(status, created_at)`. `order_code` acak (`SDY-XXXXXX`), tidak berurutan.                             |
| `order_items`   | `id` BIGINT PK · `order_id` FK→orders (CASCADE) · `menu_id` FK→menus (RESTRICT) · `menu_name` · `unit_price` · `quantity` · `subtotal` · `notes` NULL                                                                                                       | `menu_name` dan `unit_price` adalah **snapshot** saat order dibuat.                                          |

`operating_hours` (JSON), contoh bentuk:

```json
[{ "day": "mon", "open": "08:00", "close": "22:00", "isClosed": false }]
```

`day` ∈ `mon, tue, wed, thu, fri, sat, sun`; `open`/`close` berformat `HH:mm` atau `null` jika tutup.

## Status pesanan

```
pending ──▶ processing ──▶ ready ──▶ completed
   │             │
   └──▶ cancelled ◀┘
```

| Dari                     | Boleh ke                  |
| ------------------------ | ------------------------- |
| `pending`                | `processing`, `cancelled` |
| `processing`             | `ready`, `cancelled`      |
| `ready`                  | `completed`               |
| `completed`, `cancelled` | (status akhir)            |

Aturan ini ditegakkan di `apps/api/src/modules/orders/orderStatus.js` (sumber kebenaran).
Cermin untuk UI ada di `apps/web/src/features/orders/types.ts`.

## Konvensi

- **Waktu disimpan dan dikirim dalam UTC.** Koneksi diset UTC; frontend memformat ke Asia/Makassar (WITA). Filter tanggal API memakai batas hari di zona waktu usaha.
- Kolom `snake_case` di database; `camelCase` di kode dan JSON API (dipetakan di `config/caseMappers.js`).
- Kolom `DATE` dikembalikan sebagai string `YYYY-MM-DD`.
- Migration bernomor `001_`, `002_`, ... Buat baru dengan `npm --prefix apps/api run db:make nama_migration`.

## Sengaja tidak dibuat di MVP

`roles`, `customers`, `payments`, `tables`, `refresh_tokens`.

## Fitur tambahan (setelah MVP)

`order_status_logs` (jejak perubahan status), `chat_logs` (evaluasi chatbot, perlu kesepakatan
privasi), `menu_options` (varian ukuran, ice/hot, topping).
