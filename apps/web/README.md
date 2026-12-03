# apps/web

Frontend Seedy Coffee: React 19 + Vite + TypeScript + Tailwind CSS v4. Desain mengikuti referensi homepage
(krem hangat, espresso, aksen karamel; judul Playfair Display, teks Inter, keduanya di-host sendiri lewat npm).

```bash
npm run dev        # http://localhost:5173 (proxy /api dan /uploads ke backend)
npm run build      # type-check + build produksi
npm run preview    # menyajikan build (port 4173, dengan proxy yang sama)
npm run lint
npm test           # vitest (jsdom)
```

## Struktur `src/`

| Folder | Isi |
|---|---|
| `app/` | `App`, `providers`, `router` (halaman dashboard di-lazy-load), `paths`, `queryClient` |
| `routes/` | `ProtectedRoute` (wajib login), `RoleRoute` (wajib role) |
| `pages/customer/` | Beranda, Menu, Detail Menu, Keranjang, Checkout, Status Pesanan, Lacak Pesanan |
| `pages/dashboard/` | Login, Pesanan masuk, Detail, Riwayat; `admin/` untuk Menu, Kategori, Promosi, Info usaha |
| `features/<fitur>/` | `api.ts` (panggilan API), `hooks.ts` (TanStack Query), `types.ts`, `components/` |
| `features/home/` | Seksi beranda: Hero, SeasonalFavourites, PromoBanner, Story, FeatureStrip, Location |
| `features/admin/*` | API + hook + form untuk menu, kategori, promosi, info usaha, dan `ImageField` (unggah gambar) |
| `components/ui/` | Button, LinkButton, Modal (`<dialog>`), ConfirmDialog, Field, Switch, Pagination, SmartImage, Toast |
| `components/layout/` | Customer: AnnouncementBar, Navbar, Footer; Dashboard: DashboardLayout |
| `components/feedback/` | Skeleton, ErrorState, EmptyState, **AsyncView** (pola loading/error/kosong seragam) |
| `content/siteContent.ts` | Copywriting statis dari desain referensi (data usaha yang bisa berubah **tidak** ditulis di sini) |
| `lib/` | `apiClient`, `errorMessages`, `assets` (path gambar), `businessHours`, `formatRupiah`, `formatDate` |
| `styles/index.css` | Token desain Tailwind (`cream`, `espresso`, `caramel`, …) |

Alias impor: `@/...` = `src/...`.

## Prinsip

- **Data usaha dari database**: menu, harga, promo, alamat, jam buka, WhatsApp, Instagram diambil dari API. Teks yang
  tidak berubah (headline, cerita merek) ada di `content/siteContent.ts`.
- **Gambar dengan placeholder**: semua gambar lewat `SmartImage`; jika berkas belum ada, tampil placeholder netral.
  Daftar nama berkas: [`public/images/README.md`](public/images/README.md).
- **Harga tidak dipercaya dari browser**: total di keranjang hanya perkiraan; total resmi dihitung server.
- Hanya Tailwind CSS (tanpa Bootstrap).

## Catatan konten dari desain referensi

Angka pada `SITE.hero.stats` ("10K+ pelanggan", "4.9 rating") berasal dari desain referensi. Pastikan akurat sebelum
rilis, atau kosongkan array-nya agar bagian itu tersembunyi. Elemen desain berikut sengaja tidak dibuat karena di luar MVP:
kode voucher/"Klaim penawaran" (promo bersifat informasi), form newsletter, dan halaman Privasi/Syarat & Ketentuan.
