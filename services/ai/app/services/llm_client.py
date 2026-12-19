import asyncio
import logging
from typing import Protocol

from app.core.config import Settings

logger = logging.getLogger(__name__)


class LLMError(Exception):
    """Gagal mendapat jawaban dari LLM (timeout, API error, atau jawaban kosong)."""


class LLMClient(Protocol):
    async def generate(self, system_instruction: str, prompt: str) -> str: ...


class GeminiClient:
    """Pembungkus Gemini API. Mengganti provider (mis. OpenAI) cukup membuat kelas lain
    dengan method `generate` yang sama, tanpa mengubah orchestrator."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client = None

    def _get_client(self):
        if not self._settings.gemini_api_key:
            raise LLMError("GEMINI_API_KEY belum diisi")
        if self._client is None:
            from google import genai  # impor lazy: service tetap bisa start tanpa API key

            self._client = genai.Client(api_key=self._settings.gemini_api_key)
        return self._client

    async def embed(self, texts: list[str], *, query: bool = False) -> list[list[float]]:
        from google.genai import types

        instruction = "task: search result | query: " if query else "title: Menu Seedy | text: "
        response = await self._get_client().aio.models.embed_content(
            model="gemini-embedding-2",
            contents=[types.Content(parts=[types.Part(text=instruction + text)]) for text in texts],
            config=types.EmbedContentConfig(
                output_dimensionality=768, http_options=types.HttpOptions(api_version="v1beta")
            ),
        )
        vectors = [item.values or [] for item in response.embeddings or []]
        if len(vectors) != len(texts) or any(len(vector) != 768 for vector in vectors):
            raise LLMError("Gemini mengembalikan embedding yang tidak lengkap")
        return vectors

    async def generate(self, system_instruction: str, prompt: str) -> str:
        try:
            client = self._get_client()
            from google.genai import types

            response = await asyncio.wait_for(
                client.aio.models.generate_content(
                    model=self._settings.llm_model,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        max_output_tokens=self._settings.llm_max_output_tokens,
                    ),
                ),
                timeout=self._settings.llm_timeout_seconds,
            )
            text = (response.text or "").strip()
        except LLMError:
            raise
        except TimeoutError as exc:
            raise LLMError("LLM timeout") from exc
        except Exception as exc:  # noqa: BLE001 - semua error SDK dibungkus jadi LLMError
            logger.warning("Gemini API error: %s", type(exc).__name__)
            raise LLMError("LLM error") from exc

        if not text:
            raise LLMError("LLM mengembalikan jawaban kosong")
        return text
