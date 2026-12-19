import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api import routes_chat, routes_health
from app.core.config import get_settings
from app.core.logging import setup_logging
from app.services.chat_orchestrator import ChatOrchestrator
from app.services.intent_service import IntentService
from app.services.llm_client import GeminiClient, LLMClient, OllamaClient
from app.services.vector_retrieval import ChromaMenuRetriever

logger = logging.getLogger(__name__)

_STATUS_CODES = {
    401: "UNAUTHORIZED",
    404: "NOT_FOUND",
    405: "METHOD_NOT_ALLOWED",
    422: "VALIDATION_ERROR",
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    setup_logging(settings.log_level)

    intent_service = IntentService()
    intent_service.load(settings.resolved_model_path)
    if not settings.ai_internal_key:
        logger.warning("AI_INTERNAL_KEY kosong: semua request akan ditolak (401).")
    if not settings.llm_configured:
        logger.warning("GEMINI_API_KEY kosong: jawaban LLM akan memakai fallback.")
    elif settings.rag_mode == "chroma" and not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY kosong: retrieval Chroma akan memakai konteks lokal.")

    gemini = GeminiClient(settings)
    llm: LLMClient = OllamaClient(settings) if settings.llm_provider == "ollama" else gemini
    menu_retriever = None
    if settings.rag_mode == "chroma":
        menu_retriever = ChromaMenuRetriever(
            gemini,
            host=settings.chroma_host,
            port=settings.chroma_port,
            timeout=settings.rag_timeout_seconds,
        ).retrieve
    logger.info("Mode retrieval menu: %s", settings.rag_mode)
    model = settings.ollama_model if settings.llm_provider == "ollama" else settings.llm_model
    logger.info("Provider generasi: %s (model=%s)", settings.llm_provider, model)

    app.state.intent_service = intent_service
    app.state.orchestrator = ChatOrchestrator(
        classifier=intent_service,
        llm=llm,
        confidence_threshold=settings.intent_confidence_threshold,
        max_message_length=settings.max_message_length,
        menu_retriever=menu_retriever,
    )
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Seedy Coffee AI Service",
        version="0.1.0",
        description="Layanan internal Asisten Seedy. Hanya dipanggil oleh backend Express.",
        lifespan=lifespan,
        docs_url=None if settings.app_env == "production" else "/docs",
        redoc_url=None,
    )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(_: Request, exc: HTTPException) -> JSONResponse:
        code = _STATUS_CODES.get(exc.status_code, "INTERNAL_ERROR")
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": {"code": code, "message": str(exc.detail)}},
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        details = [
            {"field": ".".join(str(p) for p in err["loc"] if p != "body"), "message": err["msg"]}
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Request tidak valid",
                    "details": details,
                }
            },
        )

    app.include_router(routes_chat.router)
    app.include_router(routes_health.router)
    return app


app = create_app()
