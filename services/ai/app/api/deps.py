from fastapi import Request

from app.services.chat_orchestrator import ChatOrchestrator
from app.services.intent_service import IntentService


def get_orchestrator(request: Request) -> ChatOrchestrator:
    return request.app.state.orchestrator


def get_intent_service(request: Request) -> IntentService:
    return request.app.state.intent_service
