import logging
import os
from pathlib import Path
from urllib.parse import urlsplit

import httpx
from dotenv import load_dotenv
from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.error import TelegramError
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters

logger = logging.getLogger(__name__)
MAX_QUESTION_LENGTH = 300  # Batas dari kontrak Express POST /chat
REPLY_CHUNK_SIZE = 2000
FALLBACK = "Asisten Seedy sedang tidak tersedia. Coba lagi sebentar lagi, ya."


class SeedyBot:
    def __init__(self, api_url: str, timeout: float) -> None:
        self.chat_url = f"{api_url.rstrip('/')}/chat"
        self.timeout = timeout

    async def start(self, update: Update, _: ContextTypes.DEFAULT_TYPE) -> None:
        if message := update.effective_message:
            await message.reply_text(
                "Halo! Aku Asisten Seedy. Tanya aku soal menu, harga, promo, lokasi, atau jam buka. "
                "Contohnya: Harga Kopi Susu berapa?"
            )

    async def answer(self, update: Update, _: ContextTypes.DEFAULT_TYPE) -> None:
        message = update.effective_message
        if message is None or message.text is None:
            return

        question = message.text.strip()
        if not question or len(question) > MAX_QUESTION_LENGTH:
            await message.reply_text("Tulis pertanyaan dengan panjang 1–300 karakter, ya.")
            return

        reply, keyboard = await self.ask(question)
        for start in range(0, len(reply), REPLY_CHUNK_SIZE):
            end = start + REPLY_CHUNK_SIZE
            await message.reply_text(reply[start:end], reply_markup=keyboard if end >= len(reply) else None)

    async def ask(self, question: str) -> tuple[str, InlineKeyboardMarkup | None]:
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(self.chat_url, json={"message": question, "history": []})
            response.raise_for_status()
            body = response.json()
        except httpx.HTTPStatusError as exc:
            status = exc.response.status_code
            logger.warning("Endpoint chat membalas HTTP %s", status)
            if status == 429:
                return "Asisten sedang menerima banyak pertanyaan. Coba lagi sebentar lagi, ya.", None
            return FALLBACK, None
        except (httpx.RequestError, ValueError) as exc:
            logger.warning("Gagal mengambil jawaban Seedy (%s)", type(exc).__name__)
            return FALLBACK, None

        data = body.get("data") if isinstance(body, dict) and body.get("success") is True else None
        reply = data.get("reply") if isinstance(data, dict) else None
        if not isinstance(reply, str) or not reply.strip():
            logger.warning("Endpoint chat mengembalikan jawaban kosong atau tidak valid")
            return FALLBACK, None
        return reply.strip(), whatsapp_button(data.get("handoff"))


def whatsapp_button(handoff: object) -> InlineKeyboardMarkup | None:
    if not isinstance(handoff, dict) or handoff.get("type") != "whatsapp":
        return None
    url = handoff.get("url")
    if not isinstance(url, str):
        return None
    try:
        parsed = urlsplit(url)
    except ValueError:
        return None
    if parsed.scheme != "https" or parsed.netloc.lower() != "wa.me":
        return None
    return InlineKeyboardMarkup([[InlineKeyboardButton("Hubungi pemilik via WhatsApp", url=url)]])


async def log_bot_error(_: object, context: ContextTypes.DEFAULT_TYPE) -> None:
    logger.warning("Telegram gagal memproses pesan (%s)", type(context.error).__name__)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    # URL permintaan Telegram memuat token bot.
    logging.getLogger("httpx").setLevel(logging.WARNING)
    load_dotenv(Path(__file__).with_name(".env"))
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        raise SystemExit("Isi TELEGRAM_BOT_TOKEN di services/telegram-bot/.env.")

    api_url = os.getenv("SEEDY_API_URL", "http://127.0.0.1:3000/api/v1")
    try:
        timeout = int(os.getenv("SEEDY_API_TIMEOUT_SECONDS", "90"))
        if timeout <= 0:
            raise ValueError
    except ValueError:
        raise SystemExit("SEEDY_API_TIMEOUT_SECONDS harus berupa bilangan bulat positif.") from None

    bot = SeedyBot(api_url, timeout)
    try:
        application = Application.builder().token(token).build()
        private_chat = filters.ChatType.PRIVATE
        application.add_handler(CommandHandler("start", bot.start, filters=private_chat))
        application.add_handler(MessageHandler(private_chat & filters.TEXT & ~filters.COMMAND, bot.answer))
        application.add_error_handler(log_bot_error)
        logger.info("Menjalankan Asisten Seedy di Telegram")
        application.run_polling(allowed_updates=["message"])
    except TelegramError as exc:
        raise SystemExit(f"Bot gagal berjalan ({type(exc).__name__}). Cek token dan koneksi Telegram.") from None


if __name__ == "__main__":
    main()
