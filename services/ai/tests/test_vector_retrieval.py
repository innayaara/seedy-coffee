import asyncio
from unittest.mock import AsyncMock

from app.schemas.chat import ChatRequest, MenuContext
from app.services.chat_orchestrator import ChatOrchestrator
from app.services.vector_retrieval import ChromaMenuRetriever
from tests.conftest import FakeClassifier, FakeLLM


def test_chroma_indexes_only_current_documents_and_returns_current_price(monkeypatch):
    indexed = set()
    upserted_batches = []
    query_count = 0

    async def post(client, path, payload):
        nonlocal query_count
        endpoint = path.rsplit("/", 1)[-1]
        if endpoint == "collections":
            return {"id": "collection-id"}
        keys = payload["ids"]
        if endpoint == "get":
            return {"ids": [key for key in keys if key in indexed]}
        if endpoint == "upsert":
            indexed.update(keys)
            upserted_batches.append(keys)
            return None
        assert endpoint == "query"
        query_count += 1
        assert set(keys) <= indexed
        return {"ids": [keys]}

    gemini = AsyncMock()
    gemini.embed.side_effect = lambda texts, **kwargs: [[0.5, 0.5] for _ in texts]
    retriever = ChromaMenuRetriever(gemini, host="localhost", port=8001, timeout=1)
    monkeypatch.setattr(retriever, "_post", post)

    async def verify():
        latte = MenuContext(name="Latte", price=18000)
        tea = MenuContext(name="Teh", price=12000)
        assert await retriever.retrieve("harga latte", [latte, tea]) == [latte, tea]
        new_latte = latte.model_copy(update={"price": 20000})
        sold_out_tea = tea.model_copy(update={"is_available": False})
        assert await retriever.retrieve("harga latte", [new_latte, sold_out_tea]) == [new_latte]
        assert await retriever.retrieve("ada menu apa aja?", [new_latte, sold_out_tea]) == [new_latte]

    asyncio.run(verify())
    assert len(upserted_batches) == 1
    assert query_count == 2


def test_chat_uses_vector_results_and_falls_back_to_local_retrieval(monkeypatch):
    latte = MenuContext(name="Latte", price=18000)
    tea = MenuContext(name="Teh", price=12000)
    rev = AsyncMock(return_value=[latte])
    llm = FakeLLM()
    request = ChatRequest(message="harga latte", context={"menus": [latte, tea]})
    orchestrator = ChatOrchestrator(FakeClassifier("tanya_harga"), llm, 0.4, menu_retriever=rev)
    asyncio.run(orchestrator.handle(request))
    assert "Rp 18.000" in llm.calls[-1][1]
    assert "Teh" not in llm.calls[-1][1]

    retriever = ChromaMenuRetriever(AsyncMock(), host="localhost", port=8001, timeout=1)
    monkeypatch.setattr(retriever, "_post", AsyncMock(side_effect=ConnectionError))
    orchestrator = ChatOrchestrator(
        FakeClassifier("tanya_harga"), llm, 0.4, menu_retriever=retriever.retrieve
    )
    asyncio.run(orchestrator.handle(request))
    assert "Rp 18.000" in llm.calls[-1][1]
    assert "Rp 12.000" in llm.calls[-1][1]
