# Kamus data

Pemilik: Data Science. Semua berkas ada di `data/processed/` dalam format CSV, encoding UTF-8,
pemisah koma, baris pertama adalah header. Teks yang mengandung koma harus diberi tanda kutip ganda.

## `intents_train.csv` dan `intents_test.csv`

Dipakai AI Engineer (`python -m app.ml.train`).

| Kolom | Tipe | Wajib | Aturan |
|---|---|---|---|
| `text` | string | ya | Kalimat pertanyaan pelanggan, apa adanya (tanpa data pribadi). Normalisasi dilakukan kode, bukan di CSV. |
| `intent` | string | ya | Harus salah satu dari [intent-taxonomy.md](../contracts/intent-taxonomy.md) |

Aturan kualitas (disepakati bersama AI Engineer):

- Minimal **30 contoh per intent** untuk training awal (target akhir lebih banyak, bervariasi gaya bahasa,
  termasuk singkatan dan salah ketik wajar).
- `intents_test.csv` **tidak boleh** berisi kalimat yang sama dengan `intents_train.csv`.
- Jumlah contoh antar-intent tidak boleh terlalu timpang (rasio terbesar:terkecil di bawah 3:1).
- Tidak ada baris duplikat dan tidak ada intent di luar taksonomi (training menolak berkas seperti itu).

## `menu_seed.csv`

Dipakai backend (`npm --prefix apps/api run db:seed`) untuk mengisi kategori dan menu awal.
Seed aman dijalankan berulang (tidak membuat duplikat).

| Kolom | Tipe | Wajib | Aturan |
|---|---|---|---|
| `category` | string | ya | Nama kategori (maks 60 karakter). Kategori dibuat otomatis, urutannya sesuai kemunculan. |
| `name` | string | ya | Nama menu (maks 120 karakter) |
| `description` | string | tidak | Deskripsi singkat |
| `price` | integer | ya | Rupiah penuh tanpa titik/koma (mis. `22000`) |
| `image_url` | string | tidak | Path gambar: `/images/menu/<slug-nama-menu>.jpg` (berkas diletakkan di `apps/web/public/images/menu/`), atau URL http(s). Boleh kosong (tampil placeholder). Lihat [aset gambar](../../apps/web/public/images/README.md) |
| `is_available` | `1`/`0` | tidak | Default `1` |

Data harga dan menu harus berasal dari sumber resmi Seedy Coffee, bukan perkiraan.

## `slang_normalization.csv`

Dipakai `services/ai/app/ml/preprocessing.py`.

| Kolom | Tipe | Wajib | Aturan |
|---|---|---|---|
| `slang` | string | ya | Satu kata bentuk tidak baku (huruf kecil) |
| `baku` | string | ya | Bentuk baku pengganti (huruf kecil) |

**Penting:** kamus ini ikut menentukan hasil training. Jika kamus berubah, model harus dilatih ulang,
dan versi kamus (commit) dicatat di `model_card.md`.

## Versi dan perubahan

Setiap perubahan format kolom lewat PR yang menyentuh dokumen ini dan diumumkan ke Full-Stack serta AI Engineer.
