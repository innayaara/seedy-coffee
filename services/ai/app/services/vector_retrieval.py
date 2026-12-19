"""Retrieval menu melalui Chroma, dengan snapshot Express sebagai sumber data."""

import asyncio
import logging
import re
from collections.abc import Awaitable, Callable
from uuid import NAMESPACE_URL, uuid5

import httpx

from app.schemas.chat import MenuContext
from app.services.llm_client import GeminiClient
from app.services.retrieval import DEFAULT_TOP_K

logger = logging.getLogger(__name__)
MenuRetriever = Callable[[str, list[MenuContext]], Awaitable[list[MenuContext] | None]]
_CATALOG_QUESTION = re.compile(r"\b(?:apa (?:saja|aja)|daftar menu|semua menu)\b", re.I)
_COLLECTION_NAME = "seedy-menu-gemini-embedding-2-768-v1"
_EMBED_BATCH_SIZE = 32
_COLLECTIONS = "/api/v2/tenants/default_tenant/databases/default_database/collections"


class ChromaMenuRetriever:
    def __init__(self, gemini: GeminiClient, *, host: str, port: int, timeout: float) -> None:
        self._gemini = gemini
        self._url = httpx.URL(scheme="http", host=host, port=port)
        self._timeout = timeout
        self._index_lock = asyncio.Lock()

    async def retrieve(self, query: str, menus: list[MenuContext]) -> list[MenuContext] | None:
        available = [menu for menu in menus if menu.is_available]
        if not available or not query.strip() or _CATALOG_QUESTION.search(query):
            return available

        try:
            return await asyncio.wait_for(self._search(query, available), timeout=self._timeout)
        except Exception as exc:
            # Layanan opsional: kembalikan kontrol ke prompt builder untuk retrieval lokal.
            logger.warning("Retrieval Chroma gagal (%s), memakai konteks lokal", type(exc).__name__)
            return None

    async def _post(self, client: httpx.AsyncClient, path: str, payload: dict):
        response = await client.post(path, json=payload)
        response.raise_for_status()
        return response.json() if response.content else None

    async def _search(self, query: str, menus: list[MenuContext]) -> list[MenuContext] | None:
        documents: dict[str, str] = {}
        current_menus: dict[str, list[MenuContext]] = {}
        for menu in menus:
            text = " | ".join(part for part in (menu.name, menu.category, menu.description) if part)
            key = uuid5(NAMESPACE_URL, text).hex
            documents[key] = text
            current_menus.setdefault(key, []).append(menu)

        keys = list(documents)
        async with httpx.AsyncClient(base_url=self._url, trust_env=False) as client:
            async with self._index_lock:
                collection = await self._post(
                    client,
                    _COLLECTIONS,
                    {
                        "name": _COLLECTION_NAME,
                        "get_or_create": True,
                        "configuration": {"hnsw": {"space": "cosine"}},
                    },
                )
                path = f"{_COLLECTIONS}/{collection['id']}"
                stored = await self._post(client, f"{path}/get", {"ids": keys, "include": []})
                existing = set(stored["ids"])
                missing = [key for key in keys if key not in existing]
                for start in range(0, len(missing), _EMBED_BATCH_SIZE):
                    batch = missing[start : start + _EMBED_BATCH_SIZE]
                    vectors = await self._gemini.embed([documents[key] for key in batch])
                    await self._post(client, f"{path}/upsert", {"ids": batch, "embeddings": vectors})

            result = await self._post(
                client,
                f"{path}/query",
                {
                    "query_embeddings": await self._gemini.embed([query], query=True),
                    "n_results": min(DEFAULT_TOP_K, len(keys)),
                    "ids": keys,
                    "include": [],
                },
            )
        ranked = [menu for key in result["ids"][0] for menu in current_menus.get(key, [])]
        if ranked:
            logger.info("Retrieval Chroma memilih %d menu", min(len(ranked), DEFAULT_TOP_K))
        return ranked[:DEFAULT_TOP_K] or None
