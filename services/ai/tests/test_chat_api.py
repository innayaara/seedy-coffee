from tests.conftest import HEADERS, FakeClassifier, FakeLLM, make_orchestrator


def test_chat_tanpa_kunci_internal_ditolak(client_factory, valid_payload):
    client = client_factory(make_orchestrator())
    res = client.post("/internal/v1/chat", json=valid_payload)
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_chat_kunci_salah_ditolak(client_factory, valid_payload):
    client = client_factory(make_orchestrator())
    res = client.post("/internal/v1/chat", json=valid_payload, headers={"X-Internal-Key": "salah"})
    assert res.status_code == 401


def test_chat_validasi_pesan_kosong(client_factory, valid_payload):
    client = client_factory(make_orchestrator())
    valid_payload["message"] = ""
    res = client.post("/internal/v1/chat", json=valid_payload, headers=HEADERS)
    assert res.status_code == 422
    body = res.json()["error"]
    assert body["code"] == "VALIDATION_ERROR"
    assert body["details"][0]["field"] == "message"


def test_chat_intent_llm_mengembalikan_jawaban_llm(client_factory, valid_payload):
    llm = FakeLLM(reply="Saat ini tidak ada promo aktif.")
    client = client_factory(make_orchestrator(FakeClassifier("tanya_promo", 0.93), llm))
    res = client.post("/internal/v1/chat", json=valid_payload, headers=HEADERS)
    assert res.status_code == 200
    data = res.json()
    assert data == {
        "reply": "Saat ini tidak ada promo aktif.",
        "intent": "tanya_promo",
        "confidence": 0.93,
        "source": "llm",
        "handoff": None,
    }
    assert len(llm.calls) == 1


def test_health_butuh_kunci_dan_melaporkan_status_model(valid_payload):
    from fastapi.testclient import TestClient

    from app.main import create_app

    with TestClient(create_app()) as client:  # menjalankan lifespan sungguhan
        assert client.get("/internal/v1/health").status_code == 401
        res = client.get("/internal/v1/health", headers=HEADERS)
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["llm_configured"] is False
        assert isinstance(body["model_loaded"], bool)
