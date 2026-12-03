# Taksonomi intent Asisten Seedy

Daftar intent resmi yang dikenali model klasifikasi. **Kode di `services/ai/app/ml/intents.py` harus
selalu sama dengan dokumen ini.** Mengubah daftar intent wajib disetujui Data Science, AI Engineer,
dan Full-Stack (karena memengaruhi dataset, model, dan perilaku chat).

| Intent                  | Arti                                                     | Penanganan                         | Data konteks yang dipakai   |
| ----------------------- | -------------------------------------------------------- | ---------------------------------- | --------------------------- |
| `sapaan`                | Salam pembuka atau basa-basi singkat                     | Template                           | -                           |
| `tanya_menu`            | Menanyakan menu apa saja yang ada, atau detail satu menu | LLM                                | Daftar menu tersedia        |
| `tanya_harga`           | Menanyakan harga menu                                    | LLM                                | Daftar menu tersedia        |
| `tanya_rekomendasi`     | Meminta rekomendasi menu                                 | LLM                                | Daftar menu tersedia        |
| `tanya_promo`           | Menanyakan promo yang sedang berlaku                     | LLM                                | Promo aktif                 |
| `tanya_lokasi`          | Menanyakan alamat atau cara ke lokasi                    | LLM                                | Info usaha                  |
| `tanya_jam_operasional` | Menanyakan jam buka/tutup                                | LLM                                | Info usaha                  |
| `tanya_cara_pesan`      | Menanyakan cara memesan atau membayar                    | LLM                                | Aturan di system prompt     |
| `keluhan`               | Komplain atau ketidakpuasan                              | Template + tombol WhatsApp pemilik | Nomor WhatsApp (info usaha) |
| `di_luar_konteks`       | Pertanyaan tidak terkait Seedy Coffee                    | Template penolakan sopan           | -                           |

Nilai khusus yang **bukan** kelas model, hanya dikembalikan service:

| Nilai     | Kapan muncul                                                               |
| --------- | -------------------------------------------------------------------------- |
| `unknown` | Model belum dimuat, atau confidence di bawah `INTENT_CONFIDENCE_THRESHOLD` |
| `mock`    | Hanya dari backend saat `AI_MOCK=true`                                     |

## Batasan

- Asisten **tidak** memproses pesanan maupun pembayaran. Pertanyaan "mau pesan" tetap masuk
  `tanya_cara_pesan`, dan jawabannya mengarahkan ke halaman Menu dan keranjang.
- `keluhan` tidak dijawab LLM; pelanggan diarahkan ke WhatsApp pemilik.

## Contoh kalimat

Contoh nyata dikumpulkan tim Data Science di `data/processed/intents_*.csv`. Kolom di bawah diisi
sebagai acuan pelabelan (tambah seiring dataset berkembang):

| Intent                  | Contoh pelabelan                     |
| ----------------------- | ------------------------------------ |
| `tanya_menu`            | "menu apa saja yang ada?"            |
| `tanya_harga`           | "harga satu porsi berapa?"           |
| `tanya_jam_operasional` | "buka sampai jam berapa?"            |
| `keluhan`               | "pesanan saya salah dan lama sekali" |
| `di_luar_konteks`       | "cuaca hari ini bagaimana?"          |
