# Data

Folder ini dikelola tim **Data Science Specialist**. Tidak ada data bisnis bawaan: semua berkas
di `processed/` sengaja hanya berisi header sampai data asli dikumpulkan dan divalidasi.

```
data/
├─ raw/           data mentah (di-gitignore, hanya .gitkeep yang di-commit)
├─ processed/     data bersih yang dipakai tim lain
│  ├─ intents_train.csv        -> dipakai AI Engineer untuk melatih model intent
│  ├─ intents_test.csv         -> dipakai untuk evaluasi model
│  └─ menu_seed.csv            -> dipakai backend (npm run db:seed) untuk mengisi kategori dan menu awal
├─ dictionary/
│  └─ slang_normalization.csv  -> kamus normalisasi slang (dipakai preprocessing)
└─ notebooks/     eksplorasi dan pembersihan (01_eda, 02_cleaning)
```

Format kolom, aturan validasi, dan jumlah minimal data per intent ada di
[`docs/data/data-dictionary.md`](../docs/data/data-dictionary.md). Daftar intent resmi ada di
[`docs/contracts/intent-taxonomy.md`](../docs/contracts/intent-taxonomy.md).

## Aturan

- Jangan memasukkan data pribadi pelanggan (nama, nomor HP) ke dataset.
- Jangan commit data mentah yang besar atau sensitif (`raw/` di-gitignore).
- Setiap perubahan format kolom wajib diumumkan ke tim Full-Stack dan AI Engineer lewat PR
  yang menyentuh `docs/data/data-dictionary.md`.
