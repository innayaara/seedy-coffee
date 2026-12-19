import asyncio
import json
from unittest.mock import AsyncMock

import httpx
import pytest

from app.core.config import Settings
from app.services.llm_client import LLMError, OllamaClient


def test_ollama_envelope_and_response(monkeypatch):
    post = AsyncMock(
        return_value=httpx.Response(
            200,
            request=httpx.Request("POST", "http://localhost/api/chat"),
            content=json.dumps({"message": {"content": "  Kopi Susu Rp 18.000.  "}}),
        )
    )
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    settings = Settings(
        llm_provider="ollama",
        gemini_api_key="",
        ollama_base_url="http://localhost:11434",
        ollama_model="qwen2.5:3b",
        llm_max_output_tokens=200,
    )

    assert settings.llm_configured
    assert asyncio.run(OllamaClient(settings).generate("Aturan", "Konteks")) == "Kopi Susu Rp 18.000."
    post.assert_awaited_once_with(
        "http://localhost:11434/api/chat",
        json={
            "model": "qwen2.5:3b",
            "messages": [
                {"role": "system", "content": "Aturan"},
                {"role": "user", "content": "Konteks"},
            ],
            "stream": False,
            "options": {"num_predict": 200},
        },
    )


def test_ollama_error_can_use_chat_fallback(monkeypatch):
    post = AsyncMock(
        return_value=httpx.Response(404, request=httpx.Request("POST", "http://localhost/api/chat")),
    )
    monkeypatch.setattr(httpx.AsyncClient, "post", post)
    with pytest.raises(LLMError, match="Ollama HTTP 404"):
        asyncio.run(OllamaClient(Settings()).generate("Aturan", "Konteks"))
