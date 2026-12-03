# Aset gambar

Semua gambar disiapkan sendiri oleh tim (tidak ada gambar bawaan). Selama berkas belum ada, website
menampilkan **placeholder netral** (kotak krem dengan ikon cangkir dan nama berkas yang diharapkan),
jadi tampilan tidak pernah rusak.

Berkas di folder `public/` dilayani apa adanya, jadi `public/images/site/hero-main.jpg`
dipanggil dengan path `/images/site/hero-main.jpg`.

## 1. Gambar situs (nama berkas tetap)

Path dipusatkan di [`src/lib/assets.ts`](../../src/lib/assets.ts). Cukup letakkan berkas dengan nama persis di bawah ini.

| Letakkan di | Dipakai di | Rasio / ukuran saran | Isi yang cocok |
|---|---|---|---|
| `public/images/site/hero-main.jpg` | Hero beranda (kartu kanan) | 4:3, mis. 1600×1200 | Foto suasana interior kafe |
| `public/images/site/story-latte.jpg` | Seksi "Our Story" (tengah) | ±4:5 (tinggi), mis. 1200×1500 | Foto secangkir kopi / latte art |
| `public/images/site/location-storefront.jpg` | Seksi lokasi | 16:11, mis. 1600×1100 | Foto tampak depan kedai |

Hero juga menampilkan promo aktif sebagai slide tambahan; gambarnya memakai **banner promo**
(lihat bagian 3), dan jika promo tidak punya banner, dipakai `hero-main.jpg`.

Ganti nama/path? Ubah di `src/lib/assets.ts`, bukan di komponen.

## 2. Foto menu

Foto menu **tidak** ditulis di kode. Setiap menu menyimpan path gambarnya di database (kolom `image_url`),
diisi admin lewat dashboard. Ada dua cara:

**a. Unggah lewat dashboard (paling mudah).** Menu → Tambah/Ubah → "Unggah gambar". Berkas disimpan backend di
`apps/api/uploads/` dan dilayani di `/uploads/<acak>.jpg`. Format JPG/PNG/WebP, maksimal 2 MB.
Folder `uploads/` tidak ikut Git; di server produksi, simpan/backup folder ini.

**b. Letakkan sebagai aset repo.** Simpan di `public/images/menu/` dengan nama `<slug-nama-menu>.jpg`
(huruf kecil, spasi menjadi tanda hubung), lalu isi kolom path dengan `/images/menu/<slug-nama-menu>.jpg`
pada form menu, atau pada kolom `image_url` di `data/processed/menu_seed.csv` untuk seed awal.

| Nama menu | Berkas yang disarankan |
|---|---|
| Classic Latte | `public/images/menu/classic-latte.jpg` → path `/images/menu/classic-latte.jpg` |
| Butter Croissant | `public/images/menu/butter-croissant.jpg` |

Saran: rasio 4:3 (mis. 1200×900), JPG kualitas ±80, di bawah 300 KB agar halaman ringan.

## 3. Banner promo

Diunggah admin pada form Promosi (opsional). Tampil di sisi kanan banner promo beranda dan sebagai gambar slide hero.
Saran: lanskap 4:3 atau 16:9, mis. 1200×900.

## Catatan

- Nama berkas huruf kecil, tanpa spasi (`classic-latte.jpg`, bukan `Classic Latte.JPG`), karena server Linux membedakan huruf besar/kecil.
- Hanya path berawalan `/uploads/`, `/images/`, atau URL `http(s)://` yang diterima backend untuk gambar menu/promo.
- Jangan unggah gambar yang hak ciptanya bukan milik Seedy Coffee.
