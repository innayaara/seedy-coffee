import logging
import re
import time

from app.ml import intents
from app.responses import templates
from app.schemas.chat import ChatRequest, ChatResponse, Handoff
from app.services.guardrails import prices_are_grounded, sanitize_user_text
from app.services.intent_service import IntentClassifier
from app.services.llm_client import LLMClient, LLMError
from app.services.prompt_builder import build_prompt, load_system_prompt
from app.services.vector_retrieval import MenuRetriever

logger = logging.getLogger(__name__)

_GREETING = re.compile(r"(?:hai|halo|hi|hello|selamat (?:pagi|siang|sore|malam))[.!?]*", re.I)
_COMPLAINT = re.compile(
    r"^(?:saya (?:mau|ingin) (?:komplain|mengeluh)|"
    r"pesanan (?:saya|aku) (?:salah|belum datang|(?:terlalu )?lama))\b",
    re.I,
)


class ChatOrchestrator:
    """Alur: sanitasi -> klasifikasi intent -> (template | LLM) -> respons.

    Template dipakai untuk sapaan, keluhan, di luar konteks, confidence rendah, dan saat LLM gagal.
    Jika model intent belum ada, LLM menerima konteks umum untuk menjawab pertanyaan.
    """

    def __init__(
        self,
        classifier: IntentClassifier,
        llm: LLMClient,
        confidence_threshold: float,
        max_message_length: int = 300,
        menu_retriever: MenuRetriever | None = None,
    ) -> None:
        self._classifier = classifier
        self._llm = llm
        self._threshold = confidence_threshold
        self._max_message_length = max_message_length
        self._menu_retriever = menu_retriever

    async def handle(self, request: ChatRequest) -> ChatResponse:
        started = time.perf_counter()
        response = await self._decide(request)
        logger.info(
            "chat request_id=%s intent=%s confidence=%.2f source=%s latency_ms=%d",
            request.request_id,
            response.intent,
            response.confidence,
            response.source,
            (time.perf_counter() - started) * 1000,
        )
        return response

    async def _decide(self, request: ChatRequest) -> ChatResponse:
        message = sanitize_user_text(request.message, self._max_message_length)
        whatsapp_url = request.context.business.whatsapp_url if request.context.business else None

        model_loaded = self._classifier.is_loaded
        if model_loaded:
            prediction = self._classifier.predict(message)
            if prediction.confidence < self._threshold:
                return ChatResponse(
                    reply=templates.low_confidence(),
                    intent=intents.UNKNOWN,
                    confidence=prediction.confidence,
                    source="template",
                )
            intent, confidence = prediction.intent, prediction.confidence
        else:
            intent, confidence = intents.UNKNOWN, 0.0
            if _GREETING.fullmatch(message):
                intent = intents.SAPAAN
            elif _COMPLAINT.match(message):
                intent = intents.KELUHAN

        if intent == intents.SAPAAN:
            return ChatResponse(
                reply=templates.greeting(), intent=intent, confidence=confidence, source="template"
            )
        if intent == intents.KELUHAN:
            return ChatResponse(
                reply=templates.complaint(has_whatsapp=bool(whatsapp_url)),
                intent=intent,
                confidence=confidence,
                source="template",
                handoff=Handoff(type="whatsapp", url=whatsapp_url) if whatsapp_url else None,
            )
        if intent == intents.DI_LUAR_KONTEKS:
            return ChatResponse(
                reply=templates.out_of_scope(),
                intent=intent,
                confidence=confidence,
                source="template",
            )

        retrieved_menus = None
        if self._menu_retriever and intent in (
            intents.TANYA_MENU, intents.TANYA_HARGA, intents.UNKNOWN
        ):
            retrieved_menus = await self._menu_retriever(message, request.context.menus)

        try:
            reply = await self._llm.generate(
                system_instruction=load_system_prompt(),
                prompt=build_prompt(
                    intent,
                    request,
                    message,
                    use_full_context=not model_loaded,
                    retrieved_menus=retrieved_menus,
                ),
            )
            if not prices_are_grounded(reply, request.context, message):
                logger.warning(
                    "LLM harga tidak grounded request_id=%s intent=%s",
                    request.request_id,
                    intent,
                )
                return ChatResponse(
                    reply=templates.fallback(),
                    intent=intent,
                    confidence=confidence,
                    source="fallback",
                )
        except LLMError as exc:
            logger.warning(
                "LLM gagal (%s), memakai fallback request_id=%s",
                exc,
                request.request_id,
            )
            return ChatResponse(
                reply=templates.fallback(),
                intent=intent,
                confidence=confidence,
                source="fallback",
            )

        return ChatResponse(
            reply=reply,
            intent=intent,
            confidence=confidence,
            source="llm",
        )
