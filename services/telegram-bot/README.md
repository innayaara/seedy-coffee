# Asisten Seedy di Telegram

Bot menerima pesan pribadi lewat long polling dan meneruskannya ke `POST /api/v1/chat` di Express.
Mode generation, intent, dan RAG mengikuti konfigurasi layanan AI. Jika alur keluhan memberikan tautan
WhatsApp, bot menampilkannya sebagai tombol. Versi awal mengirim setiap pertanyaan secara mandiri.

## Jalankan dari Git Bash di Windows

1. Jalankan MySQL, backend Express, dan FastAPI seperti biasa dengan `AI_MOCK=false` di Express.
2. Dari root repo, siapkan bot:

   ```bash
   cd services/telegram-bot
   python -m venv .venv
   ./.venv/Scripts/python.exe -m pip install -r requirements.txt
   test -f .env || cp .env.example .env
   ```

3. Isi `TELEGRAM_BOT_TOKEN` di `.env` dengan token BotFather. Biarkan `SEEDY_API_URL` memakai
   `http://127.0.0.1:3000/api/v1` jika Express berjalan di komputer dan port tersebut. Sesuaikan
   `SEEDY_API_TIMEOUT_SECONDS` agar lebih panjang dari `AI_TIMEOUT_MS` di Express.
4. Jalankan proses Telegram:

   ```bash
   ./.venv/Scripts/python.exe bot.py
   ```

5. Buka bot di Telegram, tekan **Start**, lalu tanya harga menu, jam buka, atau sampaikan keluhan.
   Jalankan satu proses polling per token. Komputer perlu bisa mengakses Telegram selama bot berjalan.

[Panduan BotFather](https://core.telegram.org/bots/tutorial) · [Telegram Bot API](https://core.telegram.org/bots/api#getupdates)
