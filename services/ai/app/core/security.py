import hmac

from fastapi import Depends, Header, HTTPException, status

from app.core.config import Settings, get_settings


def verify_internal_key(
    x_internal_key: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> None:
    """Hanya backend Express yang boleh memanggil AI service (header X-Internal-Key).

    Fail closed: jika AI_INTERNAL_KEY belum diisi, semua request ditolak.
    """
    expected = settings.ai_internal_key
    if not expected or not x_internal_key or not hmac.compare_digest(x_internal_key, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Kunci internal tidak valid"
        )
