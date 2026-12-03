from fastapi import APIRouter, Depends

from app.api.deps import get_intent_service
from app.core.config import Settings, get_settings
from app.core.security import verify_internal_key
from app.services.intent_service import IntentService

router = APIRouter(prefix="/internal/v1", dependencies=[Depends(verify_internal_key)])


@router.get("/health")
async def health(
    intent_service: IntentService = Depends(get_intent_service),
    settings: Settings = Depends(get_settings),
) -> dict:
    return {
        "status": "ok",
        "model_loaded": intent_service.is_loaded,
        "model_version": intent_service.version,
        "llm_configured": settings.llm_configured,
    }
