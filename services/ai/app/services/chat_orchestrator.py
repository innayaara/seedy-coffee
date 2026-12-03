import logging
import time

from app.ml import intents
from app.responses import templates
from app.schemas.chat import ChatRequest, ChatResponse, Handoff
from app.services.guardrails import sanitize_user_text
from app.services.intent_service import IntentClassifier
from app.services.llm_client import LLMClient, LLMError
from app.services.prompt_builder import build_prompt, load_system_prompt

logger = logging.getLogger(__name__)


class ChatOrchestrator:
    """Alur: sanitasi -> klasifikasi intent -> (template | LLM) -> respons.

    Template dipakai untuk sapaan, keluhan, di luar konteks, confidence rendah, dan saat LLM gagal.
    LLM hanya dipanggil untuk intent yang butuh jawaban berbasis data.
    """

    def __init__(
        self,
        classifier: IntentClassifier,
        llm: LLMClient,
        confidence_threshold: float,
        max_message_length: int = 300,
    ) -> None:
        self._classifier = classifier
        self._llm = llm
        self._threshold = confidence_threshold
        self._max_message_length = max_message_length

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

        if not self._classifier.is_loaded:
            # Model belum dilatih/dimuat: jangan menebak, beri jawaban aman
            return ChatResponse(
                reply=templates.fallback(),
                intent=intents.UNKNOWN,
                confidence=0.0,
                source="fallback",
            )

        prediction = self._classifier.predict(message)

        if prediction.confidence < self._threshold:
            return ChatResponse(
                reply=templates.low_confidence(),
                intent=intents.UNKNOWN,
                confidence=prediction.confidence,
                source="template",
            )

        intent, confidence = prediction.intent, prediction.confidence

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

        try:
            reply = await self._llm.generate(
                system_instruction=load_system_prompt(),
                prompt=build_prompt(intent, request, message),
            )
        except LLMError as exc:
            logger.warning(
                "LLM gagal (%s), memakai fallback request_id=%s", exc, request.request_id
            )
            return ChatResponse(
                reply=templates.fallback(), intent=intent, confidence=confidence, source="fallback"
            )

        return ChatResponse(reply=reply, intent=intent, confidence=confidence, source="llm")
