"""Jawaban template (tanpa LLM). Dipakai untuk sapaan, keluhan, di luar konteks, dan fallback."""


def greeting() -> str:
    return (
        "Halo! Aku Asisten Seedy. Aku bisa bantu soal menu, harga, promo, lokasi, "
        "dan jam buka. Mau tanya apa?"
    )


def out_of_scope() -> str:
    return (
        "Maaf, aku hanya bisa membantu hal seputar Seedy Coffee: menu, harga, promo, "
        "lokasi, jam buka, dan cara memesan."
    )


def low_confidence() -> str:
    return (
        "Maaf, aku belum paham maksud pertanyaanmu. Coba tanyakan dengan kalimat lain, "
        "misalnya soal menu, harga, promo, lokasi, atau jam buka."
    )


def complaint(has_whatsapp: bool) -> str:
    if has_whatsapp:
        return (
            "Mohon maaf atas ketidaknyamanannya. Untuk keluhan, silakan hubungi pemilik "
            "langsung lewat WhatsApp agar bisa segera ditindaklanjuti."
        )
    return (
        "Mohon maaf atas ketidaknyamanannya. Untuk keluhan, silakan sampaikan langsung "
        "ke kasir atau pemilik Seedy Coffee agar bisa segera ditindaklanjuti."
    )


def fallback() -> str:
    return (
        "Maaf, Asisten Seedy sedang kesulitan menjawab. Coba lagi sebentar lagi, "
        "atau tanyakan langsung ke kasir."
    )
