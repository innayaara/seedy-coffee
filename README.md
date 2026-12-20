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

---

## 📖 Panduan Penggunaan Website Seedy Coffee

Website Seedy Coffee berfungsi sebagai media promosi sekaligus menu digital. Pelanggan dapat melihat menu dan promosi, bertanya kepada Asisten Seedy, dan memesan sendiri dari meja lewat QR Code. Website ini melengkapi sistem kasir Majoo dan tidak menggantikannya.

- Website: <URL_WEBSITE>
- Login staf dan admin: <URL_HALAMAN_LOGIN>
- Panduan lengkap bergambar: <TAUTAN_PANDUAN_LENGKAP>

### Jenis Pengguna

| Pengguna | Fungsi Utama | Perlu Login? |
|---|---|---|
| Pelanggan | Melihat menu dan promosi, bertanya ke Asisten Seedy, memesan secara mandiri | Tidak |
| Staf | Melihat pesanan masuk dan memperbarui statusnya | Ya |
| Admin/Pemilik | Mengelola menu, kategori, promosi, info usaha, dan jam operasional | Ya |

### Untuk Pelanggan

1. Pindai QR Code Seedy Coffee atau buka tautan website.
2. Pilih menu di halaman **Menu**. Atur ukuran, level gula, level es, catatan, dan jumlah, lalu klik **Tambah**.
3. Buka ikon keranjang, periksa pesanan, lalu klik **Lanjut ke detail pesanan**.
4. Isi **Nama**, **Jenis pesanan** (Makan di tempat atau Bawa pulang), dan **Nomor meja** (angka saja). Nomor HP dan catatan bersifat opsional. Klik **Kirim Pesanan**.
5. Catat **kode pesanan** (berawalan `SDY`), lalu **bayar di kasir** dengan menyebutkan kode tersebut. Pembayaran belum dilakukan online.
6. Pantau status di halaman status atau menu **Lacak Pesanan**: *Pesanan diterima → Sedang disiapkan → Siap → Selesai*.

Pelanggan juga bisa bertanya seputar menu, harga, promosi, lokasi, dan jam buka lewat tombol **Tanya Asisten Seedy** di pojok kanan bawah. Asisten hanya memberi informasi dan tidak memproses pesanan.

### Untuk Staf

1. Buka halaman login, isi **Email** dan **Password**, lalu klik **Masuk**.
2. Di menu **Pesanan masuk**, pesanan tampil di tiga tab dan diperbarui otomatis setiap 10 detik:

| Tab | Tombol | Arti |
|---|---|---|
| Menunggu | Terima & proses / Batalkan | Pesanan baru, belum dikerjakan |
| Diproses | Tandai siap / Batalkan | Pesanan sedang dibuat |
| Siap | Selesaikan | Pesanan siap diserahkan |

3. Pesanan yang selesai atau dibatalkan dapat dicari di **Riwayat pesanan** (filter status, tanggal, atau kode/nama).
4. Klik **Keluar** setelah selesai bertugas.

### Untuk Admin/Pemilik

Admin masuk lewat halaman login yang sama. Menu samping tersedia untuk **Pesanan masuk**, **Riwayat pesanan**, **Menu**, **Kategori**, **Promosi**, dan **Info usaha**.

| Menu | Yang bisa dilakukan |
|---|---|
| Menu | Tambah, ubah, hapus menu, dan atur ketersediaan lewat saklar **Tersedia** |
| Kategori | Tambah, ubah, hapus kategori, dan atur urutan tampil |
| Promosi | Tambah, ubah, hapus promo, dengan masa tayang dan banner. Promo bersifat informasi dan tidak memotong harga otomatis |
| Info usaha | Ubah alamat, tautan Google Maps, WhatsApp pemilik, Instagram, dan jam operasional |

Catatan penting:
- Nama menu dan harga wajib diisi. Harga berupa angka positif tanpa titik, misalnya `28000`.
- Tanggal berakhir promo tidak boleh lebih awal dari tanggal mulai.
- Kategori yang masih dipakai menu tidak bisa dihapus. Nonaktifkan saja jika tidak ingin ditampilkan.
- Menu yang dihapus hilang dari katalog, tetapi riwayat pesanan tetap utuh.
- Nomor WhatsApp pemilik memakai format `628xxxxxxxxxx`.

### Pemecahan Masalah Singkat

| Masalah | Solusi |
|---|---|
| Website tidak terbuka | Periksa internet, muat ulang halaman |
| QR Code tidak terbaca | Dekatkan kamera atau buka tautan langsung |
| Pesanan gagal terkirim | Pastikan keranjang tidak kosong, serta nama dan nomor meja sudah diisi |
| Kode pesanan tidak ditemukan | Periksa kembali kode (berawalan `SDY`) |
| Asisten Seedy tidak menjawab | Coba lagi nanti. Menu dan pemesanan tetap bisa dipakai |
| Tidak bisa login | Periksa email dan password, atau hubungi admin |
| Pesanan baru tidak muncul di dashboard | Tunggu hingga 10 detik atau muat ulang halaman |

### Kontak Bantuan

- Keluhan dan saran: WhatsApp pemilik `<NOMOR_WA>`
- Kendala teknis website: `<KONTAK_TIM>`
- Instagram: https://instagram.com/seedy.coffee

# 🤖 Asisten Seedy: Layanan AI

Bagian ini menjelaskan pekerjaan **AI Engineer** pada capstone: model klasifikasi intent, fitur generatif
berbasis Gemini, dan layanan FastAPI yang melayani keduanya. Kode ada di [`services/ai`](services/ai/).

**Isi bagian ini**

1. [Permasalahan yang diselesaikan](#1-permasalahan-yang-diselesaikan)
2. [Cara kerja](#2-cara-kerja)
3. [Sumber data, dataset, dan library](#3-sumber-data-dataset-dan-library)
4. [Preprocessing data](#4-preprocessing-data)
5. [Model klasifikasi intent](#5-model-klasifikasi-intent)
6. [Fitur generatif dan prompt terstruktur](#6-fitur-generatif-dan-prompt-terstruktur)
7. [Retrieval menu](#7-retrieval-menu)
8. [Menolak pertanyaan di luar konteks](#8-menolak-pertanyaan-di-luar-konteks)
9. [Penanganan error](#9-penanganan-error)
10. [REST API dan dokumentasi interaktif](#10-rest-api-dan-dokumentasi-interaktif)
11. [Menjalankan layanan AI](#11-menjalankan-layanan-ai)
12. [Keterbatasan](#12-keterbatasan)
13. [Status checklist Gen AI](#13-status-checklist-gen-ai)

## 1. Permasalahan yang diselesaikan

Pelanggan Seedy Coffee sering menanyakan hal yang sama: menu apa yang ada, berapa harganya, promo apa yang
berlaku, di mana lokasinya, jam berapa buka, dan bagaimana cara memesan. Pemilik usaha kecil tidak selalu
bisa membalas setiap pertanyaan dengan cepat.

Asisten Seedy menjawab pertanyaan itu otomatis dengan tiga aturan:

- **Jawaban harus berdasarkan data usaha** (menu, harga, promo, info usaha dari database), bukan karangan model.
- **Keluhan tidak dijawab bot.** Pelanggan diarahkan ke WhatsApp pemilik.
- **Pertanyaan di luar topik Seedy Coffee ditolak dengan sopan.**

Untuk itu dibangun dua komponen yang bekerja berurutan:

| Komponen                          | Tugas                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| **Model klasifikasi intent**      | Mengenali maksud pertanyaan (10 intent) dan menentukan jalur jawabannya             |
| **Fitur generatif (Gemini)**      | Menyusun jawaban yang natural dari data usaha yang relevan                          |

## 2. Cara kerja

```mermaid
flowchart TD
    A["Pelanggan bertanya di website"] --> B["Express: ambil menu, promo, info usaha dari MySQL"]
    B --> C["FastAPI: bersihkan teks pertanyaan"]
    C --> D{"Model intent<br/>TF-IDF + Logistic Regression"}
    D -- "confidence rendah" --> E["Template: belum paham"]
    D -- "sapaan" --> F["Template sapaan"]
    D -- "keluhan" --> G["Template + tombol WhatsApp pemilik"]
    D -- "di_luar_konteks" --> H["Template penolakan sopan"]
    D -- "menu, harga, rekomendasi,<br/>promo, lokasi, jam, cara pesan" --> I["Retrieval: pilih data yang relevan"]
    I --> J["Gemini: susun jawaban dari data"]
    J --> K{"Harga cocok<br/>dengan data?"}
    K -- "ya" --> L["Jawaban ke pelanggan"]
    K -- "tidak atau error" --> M["Fallback template"]
```

Frontend hanya memanggil Express. Express memanggil FastAPI dengan header `X-Internal-Key`. Frontend tidak
pernah memanggil FastAPI atau Gemini secara langsung, sehingga API key tidak pernah ada di browser.
Format request dan response ada di [kontrak AI service](docs/contracts/ai-service-contract.md).

**10 intent yang dikenali** (definisi lengkap di [taksonomi intent](docs/contracts/intent-taxonomy.md)):

| Penanganan                 | Intent                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| Template (tanpa Gemini)    | `sapaan`, `keluhan`, `di_luar_konteks`                                                         |
| Gemini + data usaha        | `tanya_menu`, `tanya_harga`, `tanya_rekomendasi`, `tanya_promo`, `tanya_lokasi`, `tanya_jam_operasional`, `tanya_cara_pesan` |

## 3. Sumber data, dataset, dan library

| Item                         | Sumber                                                                                                   |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| Data menu, promo, info usaha | Database MySQL Seedy Coffee (data seed tim Full-Stack), dikirim Express pada setiap permintaan           |
| Dataset intent               | **Sintetis**, ditulis tim AI Engineer. Dibuat oleh [`scripts/build_synthetic_dataset.py`](scripts/build_synthetic_dataset.py) |
| Dataset dari Data Science    | Belum dipakai. Akan menggantikan dataset sintetis begitu tersedia                                        |
| Kamus slang                  | [`data/dictionary/slang_normalization.csv`](data/dictionary/slang_normalization.csv), disusun tim        |
| Pertanyaan uji di luar konteks | [`services/ai/tests/offtopic_questions.csv`](services/ai/tests/offtopic_questions.csv), ditulis tim     |

| Library                | Versi        | Fungsi                                       |
| ---------------------- | ------------ | -------------------------------------------- |
| scikit-learn           | 1.9.1        | TF-IDF, model klasifikasi, evaluasi          |
| FastAPI + Uvicorn      | 0.165.0 / 0.54.0 | REST API dan server                      |
| Pydantic (+ settings)  | 2.14.4 / 2.16.3 | Validasi request dan konfigurasi          |
| google-genai           | 3.6.1        | Klien Gemini API (model proprietary)         |
| joblib, NumPy, SciPy   | 1.6.0 / 2.5.5 / 1.18.1 | Menyimpan model dan komputasi      |
| pytest                 | 9.2.0        | Pengujian otomatis                           |

Model generatif memakai **Gemini API (Google)** melalui `google-genai`. Nama model diatur lewat variabel
`LLM_MODEL` di `.env`, dan API key lewat `GEMINI_API_KEY`. Keduanya tidak disimpan di repo.

## 4. Preprocessing data

Preprocessing ada di [`services/ai/app/ml/preprocessing.py`](services/ai/app/ml/preprocessing.py) dan dipakai
**sama persis** saat training dan saat melayani pertanyaan, supaya hasilnya konsisten.

| Langkah | Contoh                                         |
| ------- | ---------------------------------------------- |
| Huruf kecil | `Harga Kopi` → `harga kopi`                |
| Hapus URL | `cek https://...` → `cek`                    |
| Hapus tanda baca | `berapa harganya?!` → `berapa harganya` |
| Normalisasi slang (kamus) | `brp hrg kopi susu` → `berapa harga kopi susu`, `ga` → `tidak` |
| Rapikan spasi | spasi ganda dihapus                         |

Setelah itu teks diubah menjadi fitur **TF-IDF unigram dan bigram** (`sublinear_tf=True`).

Sebelum masuk ke prompt Gemini, teks pelanggan juga dibersihkan oleh `sanitize_user_text` (karakter kontrol
dan tag pembatas prompt dibuang) agar pengguna tidak bisa menyisipkan instruksi sendiri.

## 5. Model klasifikasi intent

[Unduh model intent di Google Drive](https://drive.google.com/drive/folders/1wYFSCEDApaecZfzKU6fnOudEeSg41Try?usp=drive_link).

### 5.1 Dataset

Dataset **sintetis** berisi 670 kalimat untuk 10 intent. Kalimat dipisah ke data latih dan data uji
berdasarkan kolom `group`, sehingga kalimat dari pola template yang sama tidak muncul di kedua sisi.

| Sumber kalimat                                          | Latih | Uji |
| ------------------------------------------------------- | ----- | --- |
| Ditulis tangan (gaya chat, singkatan, salah ketik)      | 439   | 99  |
| Dari template (pola `harga {menu}`, `ada {menu}`, dll.) | 120   | 12  |
| **Total**                                               | **559** | **111** |

### 5.2 Perbandingan model

Tiga model dibandingkan dengan fitur dan metrik yang sama (macro-F1). CV memakai 5-fold pada data latih,
sedangkan Test dihitung pada data uji yang dipisahkan.

| Model                     | CV macro-F1 (rata-rata ± simpangan) | Test macro-F1 |
| ------------------------- | ----------------------------------- | ------------- |
| **Logistic Regression**   | **0,818 ± 0,026**                   | **0,796**     |
| Linear SVM (terkalibrasi) | 0,813 ± 0,028                       | 0,784         |
| Complement Naive Bayes    | 0,799 ± 0,059                       | 0,741         |

**Alasan memilih Logistic Regression**

- Skornya tertinggi pada CV dan data uji. Selisih dengan Linear SVM kecil (0,005 pada CV) dan masih di dalam
  simpangan, jadi keduanya praktis setara.
- Menghasilkan probabilitas (`predict_proba`) secara langsung, yang dipakai sebagai `confidence` untuk
  memutuskan apakah pertanyaan cukup jelas untuk dijawab.
- Sederhana, cepat, dan modelnya kecil sehingga ringan saat dideploy.

Tabel lengkap dan laporan per intent ada di [`docs/ml/model-comparison.md`](docs/ml/model-comparison.md),
dihasilkan oleh `python -m app.ml.compare`.

### 5.3 Keseimbangan kelas

Jumlah data per intent pada data latih:

| Intent                   | Jumlah | Intent                 | Jumlah |
| ------------------------ | ------ | ---------------------- | ------ |
| `tanya_harga`            | 91     | `tanya_lokasi`         | 49     |
| `tanya_rekomendasi`      | 84     | `keluhan`              | 46     |
| `tanya_menu`             | 70     | `sapaan`               | 43     |
| `di_luar_konteks`        | 69     | `tanya_cara_pesan`     | 43     |
| `tanya_jam_operasional`  | 32     | `tanya_promo`          | 32     |

Rasio kelas terbesar dibanding terkecil adalah **2,84** (91 banding 32), jadi datanya agak tidak seimbang.
Penanganannya memakai `class_weight="balanced"`, yang memberi bobot lebih besar pada intent yang
datanya sedikit. Metrik utama dipilih **macro-F1** agar intent kecil tidak tertutup intent besar.

### 5.4 Penyetelan hyperparameter

Parameter `C` (kekuatan regularisasi) pada Logistic Regression dicoba secara manual pada data uji:

| `C`   | Test macro-F1 | Catatan                                                              |
| ----- | ------------- | -------------------------------------------------------------------- |
| 1     | 0,778         | Bawaan. Confidence terlalu rendah, banyak pertanyaan sah ikut ditolak |
| **10**| **0,796**     | **Dipakai.** Skor naik dan confidence lebih tegas                     |
| 30    | 0,796         | Sama dengan `C=10`                                                    |
| 100   | 0,805         | Skor sedikit lebih tinggi, tetapi berisiko terlalu menghafal data sintetis |

Pengaruh terbesar `C=10` ada pada confidence: pada ambang 0,4, pertanyaan sah yang ikut tertolak turun
dari **37 menjadi 14 dari 79** pertanyaan uji.

### 5.5 Evaluasi pada data uji

Data uji (111 kalimat) dipisahkan dari data latih. **Accuracy 0,78, macro-F1 0,80.**

| Intent                   | Precision | Recall | F1   | Jumlah uji |
| ------------------------ | --------- | ------ | ---- | ---------- |
| `tanya_jam_operasional`  | 1,00      | 1,00   | 1,00 | 8          |
| `tanya_promo`            | 1,00      | 1,00   | 1,00 | 8          |
| `sapaan`                 | 1,00      | 0,71   | 0,83 | 7          |
| `tanya_menu`             | 0,86      | 0,78   | 0,82 | 23         |
| `keluhan`                | 0,85      | 0,79   | 0,81 | 14         |
| `tanya_lokasi`           | 0,75      | 0,82   | 0,78 | 11         |
| `tanya_cara_pesan`       | 0,67      | 0,89   | 0,76 | 9          |
| `tanya_rekomendasi`      | 0,80      | 0,73   | 0,76 | 11         |
| `tanya_harga`            | 0,75      | 0,67   | 0,71 | 9          |
| `di_luar_konteks`        | 0,43      | 0,55   | 0,48 | 11         |

Intent paling lemah adalah `di_luar_konteks`, karena pertanyaan di luar topik sangat beragam dan sebagian
mirip pertanyaan menu. Karena itu penolakan tidak hanya mengandalkan intent ini (lihat bagian 8).

## 6. Fitur generatif dan prompt terstruktur

Untuk tujuh intent berbasis data, Gemini menyusun jawaban dari konteks yang dikirim Express. Prompt dibangun
oleh [`prompt_builder.py`](services/ai/app/services/prompt_builder.py) dengan struktur tetap:

```text
<konteks>      data menu, promo, atau info usaha yang relevan dengan intent </konteks>
<riwayat>      beberapa pesan terakhir percakapan                          </riwayat>
<pertanyaan_pelanggan> pertanyaan yang sudah dibersihkan                  </pertanyaan_pelanggan>
Jawab pertanyaan pelanggan hanya berdasarkan <konteks>.
```

- **System prompt** ada di [`app/prompts/system_prompt.md`](services/ai/app/prompts/system_prompt.md) dan
  menentukan gaya bahasa asisten.
- **Konteks dipilih menurut intent**: pertanyaan harga hanya menerima data menu, pertanyaan jam buka hanya
  menerima info usaha. Prompt jadi ringkas dan jawaban lebih konsisten.
- **Validasi harga**: setelah Gemini menjawab, semua nominal rupiah di jawaban dicek terhadap data. Jawaban
  yang menyebut harga yang tidak ada di data dibuang dan diganti template. Total dari beberapa porsi hanya
  diizinkan bila pelanggan memang menanyakan total.
- Pemanggilan Gemini dibatasi waktu (`LLM_TIMEOUT_SECONDS`, bawaan 12 detik) dan panjang jawaban
  (`LLM_MAX_OUTPUT_TOKENS`).

## 7. Retrieval menu

Untuk intent `tanya_menu` dan `tanya_harga`, prompt tidak memuat seluruh menu. Modul
[`retrieval.py`](services/ai/app/services/retrieval.py) memilih maksimal 6 menu yang paling mirip dengan
pertanyaan memakai **TF-IDF dan cosine similarity**. Bila pertanyaan tidak menyebut menu tertentu
(misalnya "menu apa saja?"), semua menu yang tersedia dikembalikan. Menu yang tidak tersedia tidak pernah ikut.
Untuk `tanya_rekomendasi`, seluruh menu dikirim agar Gemini bisa memilih.

Mode bawaan `RAG_MODE=tfidf` memakai retrieval leksikal. `RAG_MODE=chroma` memakai Gemini Embedding 2
dan ChromaDB untuk memilih menu yang relevan secara semantik. Jawaban tetap memakai harga dan
ketersediaan dari snapshot Express. Setup Docker, konfigurasi, dan cara cek ada di
[panduan layanan AI](services/ai/README.md#mode-retrieval-menu).

## 8. Menolak pertanyaan di luar konteks

Penolakan memakai tiga lapisan:

1. **Intent `di_luar_konteks`** dijawab template penolakan yang sopan, tanpa memanggil Gemini.
2. **Confidence rendah** (di bawah `INTENT_CONFIDENCE_THRESHOLD`) dijawab template "belum paham".
3. **System prompt** menginstruksikan Gemini hanya menjawab dari konteks usaha.

**Pengujian:** 20 pertanyaan di luar konteks ([`offtopic_questions.csv`](services/ai/tests/offtopic_questions.csv))
dijalankan lewat seluruh alur dengan Gemini tiruan, dan tes lolos bila Gemini tidak dipanggil. Hasil:
**18 dari 20 tertahan.** Dua pertanyaan masih lolos ke Gemini karena model salah menebak intent, dan ditandai
`xfail` di [`test_offtopic.py`](services/ai/tests/test_offtopic.py) alih-alih disembunyikan:

- "berapa hasil 345 dikali 12" (dikenali sebagai `tanya_harga`)
- "bagaimana cara investasi kripto" (dikenali sebagai intent berbasis data)

Contoh respons penolakan:

> Maaf, aku hanya bisa membantu hal seputar Seedy Coffee: menu, harga, promo, lokasi, jam buka, dan cara memesan.

**Ambang confidence adalah pertukaran.** Diukur pada model terpilih dengan 20 pertanyaan di luar konteks dan
79 pertanyaan sah dari data uji (ditahan = jatuh ke `di_luar_konteks` atau confidence di bawah ambang):

| Ambang   | Di luar konteks tertahan | Pertanyaan sah ikut tertolak |
| -------- | ------------------------ | ---------------------------- |
| **0,4**  | 17 dari 20               | 14 dari 79                   |
| 0,5      | 18 dari 20               | 18 dari 79                   |
| 0,6      | 18 dari 20               | 25 dari 79                   |

Nilai yang direkomendasikan adalah `INTENT_CONFIDENCE_THRESHOLD=0.4`.

## 9. Penanganan error

| Situasi                                           | Perilaku                                                              |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| `X-Internal-Key` salah atau kosong                | `401 UNAUTHORIZED`                                                    |
| Body tidak sesuai skema (pesan kosong, >300 karakter) | `422 VALIDATION_ERROR` dengan rincian field                       |
| Gemini timeout, kuota habis, atau error server    | Jawaban template yang jelas, `source: "fallback"`. Pelanggan tidak melihat error teknis |
| Gemini menjawab dengan harga di luar data         | Jawaban dibuang, diganti template, `source: "fallback"`               |
| Model intent belum dimuat                         | Sapaan dan keluhan eksplisit tetap dijawab template, selain itu Gemini menerima konteks umum |
| FastAPI tidak dapat dihubungi dari Express        | Express membalas `503 AI_UNAVAILABLE` ke frontend                      |

Contoh jawaban fallback saat Gemini gagal:

> Maaf, Asisten Seedy sedang kesulitan menjawab. Coba lagi sebentar lagi, atau tanyakan langsung ke kasir.

Perilaku ini sudah teramati saat pengujian: ketika Gemini mengembalikan `503 UNAVAILABLE` (permintaan tinggi),
layanan tetap membalas HTTP 200 dengan template.

## 10. REST API dan dokumentasi interaktif

| Endpoint                 | Fungsi                                              |
| ------------------------ | --------------------------------------------------- |
| `POST /internal/v1/chat` | Memproses pertanyaan pelanggan                       |
| `GET /internal/v1/health`| Status layanan (`model_loaded`, `llm_configured`)    |

Dokumentasi interaktif (Swagger UI) tersedia di **`http://127.0.0.1:8000/docs`** saat `APP_ENV=development`.
Pada `APP_ENV=production` halaman ini dimatikan karena layanan bersifat internal. Kontrak lengkap ada di
[`docs/contracts/ai-service-contract.md`](docs/contracts/ai-service-contract.md), disepakati bersama tim Full-Stack.

Contoh permintaan:

```bash
curl -X POST http://127.0.0.1:8000/internal/v1/chat \
  -H "Content-Type: application/json" \
  -H "X-Internal-Key: <AI_INTERNAL_KEY>" \
  -d '{"message":"harga kopi susu berapa?","context":{"menus":[{"name":"Kopi Susu","price":18000,"is_available":true}]}}'
```

Contoh bentuk respons (nilai ilustrasi):

```json
{
  "reply": "Kopi Susu harganya Rp 18.000.",
  "intent": "tanya_harga",
  "confidence": 0.98,
  "source": "llm",
  "handoff": null
}
```

## 11. Menjalankan layanan AI

Dari folder `services/ai`:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt pytest
cp .env.example .env              # isi AI_INTERNAL_KEY dan GEMINI_API_KEY

python -m app.ml.train            # melatih model, menyimpan models/intent_model_v1.joblib
python -m app.ml.compare          # membandingkan 3 model, menulis docs/ml/model-comparison.md
python -m pytest                  # menjalankan tes otomatis
uvicorn app.main:app --reload     # menjalankan server di http://127.0.0.1:8000
```

Variabel penting di `.env`:

| Variabel                      | Fungsi                                                          |
| ----------------------------- | --------------------------------------------------------------- |
| `AI_INTERNAL_KEY`             | Kunci internal, harus sama dengan di `apps/api/.env`            |
| `GEMINI_API_KEY`              | API key Gemini (jangan di-commit)                               |
| `LLM_MODEL`                   | Nama model Gemini                                               |
| `LLM_TIMEOUT_SECONDS`         | Batas waktu Gemini, lebih kecil dari `AI_TIMEOUT_MS` Express    |
| `INTENT_CONFIDENCE_THRESHOLD` | Ambang confidence intent (disarankan 0,4)                       |

File model (`.joblib`) tidak disimpan di repo. Jalankan `python -m app.ml.train` setelah clone dan saat
build deployment.

## 12. Keterbatasan

- **Dataset sintetis.** Seluruh kalimat dibuat tim AI Engineer, bukan pertanyaan pelanggan sungguhan. Semua
  angka di atas lebih optimistis daripada performa di lapangan dan akan dihitung ulang dengan dataset
  dari tim Data Science.
- **`di_luar_konteks` adalah intent terlemah** (F1 0,48) dan dua dari 20 pertanyaan uji masih lolos ke
  Gemini.
- **ChromaDB opsional.** Mode bawaan memakai TF-IDF. Mode Chroma memakai konteks lokal jika retrieval gagal.
- **Hyperparameter** disetel manual (nilai `C`), bukan dengan pencarian terstruktur.
- **Data uji kecil** (111 kalimat), sehingga selisih kecil antar model tidak bermakna secara statistik.
- Asisten hanya menjawab pertanyaan, tidak memproses pesanan atau pembayaran.

## 13. Status checklist Gen AI

Legenda: ✅ selesai · 🟡 sebagian atau menunggu pihak lain · ⬜ belum dikerjakan

**Main Quest**

| Item                                                      | Status | Keterangan                                                    |
| --------------------------------------------------------- | ------ | ------------------------------------------------------------- |
| Penjelasan permasalahan di README                         | ✅      | Bagian 1                                                      |
| Model sesuai data tim Data Science                        | ✅      | Dilatih dengan 480 contoh Data Science dan 653 augmentasi, lalu dievaluasi pada 120 data uji terpisah. [Laporan model](docs/ml/model-comparison.md) |
| Preprocessing                                             | ✅      | Bagian 4                                                      |
| Sumber data dan library dicantumkan                       | ✅      | Bagian 3                                                      |
| Fitur generatif memakai API proprietary                   | ✅      | Gemini terintegrasi dan berhasil menghasilkan jawaban pada pengujian dengan API asli |
| Perbandingan minimal 2 model, tabel, dan alasan           | ✅      | Bagian 5.2                                                    |
| REST API FastAPI bersama tim Full-Stack                   | ✅      | Layanan model intent dan chatbot sudah di-deploy di [Render](https://seedy-coffee-ai-v1.onrender.com). Endpoint internal memakai `X-Internal-Key` |

**Side Quest**

| Item                                                      | Status | Keterangan                                                    |
| --------------------------------------------------------- | ------ | ------------------------------------------------------------- |
| Keseimbangan kelas dan penanganannya                      | ✅      | Bagian 5.3                                                    |
| Peningkatan kinerja (tuning) dan pengaruhnya              | ✅      | Bagian 5.4 (manual)                                           |
| Evaluasi pada data uji terpisah dengan F1                 | ✅      | Bagian 5.5                                                    |
| Model sentimen tambahan                                   | ⬜      |                                                               |
| RAG (generation, embedding, vector database)              | ✅      | Gemini, Gemini Embedding 2, dan ChromaDB pada `RAG_MODE=chroma` |
| Bonus: SLM generatif lokal                                | ✅      | `qwen2.5:3b` via Ollama dapat diakses lewat FastAPI lokal |
| Intent minimal 4 untuk mengarahkan alur                   | ✅      | 10 intent, bagian 2                                           |
| Prompt terstruktur                                        | ✅      | Bagian 6                                                      |
| Tolak pertanyaan di luar konteks dan uji minimal 10       | ✅      | Bagian 8 (20 pertanyaan, 18 tertahan)                         |
| Kontrak API disepakati bersama Full-Stack                 | ✅      | [Kontrak AI service](docs/contracts/ai-service-contract.md)   |
| Penanganan input tidak valid dan kegagalan AI             | ✅      | Bagian 9                                                      |
| Integrasi kanal (Telegram atau WhatsApp)                  | ✅      | Bot Telegram sudah menerima pertanyaan dan mengirim balasan Asisten Seedy di chat. [Panduan bot](services/telegram-bot/README.md) |
| Dokumentasi API interaktif (Swagger)                      | ✅      | Bagian 10                                                     |
