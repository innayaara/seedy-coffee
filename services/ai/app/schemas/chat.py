"""Skema request/response AI service. Sumber kebenaran kontrak: docs/contracts/ai-service-contract.md"""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class _Base(BaseModel):
    model_config = ConfigDict(extra="ignore")


class HistoryMessage(_Base):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=500)


class BusinessContext(_Base):
    name: str | None = None
    description: str | None = None
    address: str | None = None
    maps_url: str | None = None
    whatsapp_url: str | None = None
    instagram_url: str | None = None
    operating_hours: list[dict] | None = None


class MenuContext(_Base):
    name: str
    category: str | None = None
    price: int
    description: str | None = None
    is_available: bool = True


class PromotionContext(_Base):
    title: str
    description: str | None = None
    start_date: str
    end_date: str


class ChatContext(_Base):
    business: BusinessContext | None = None
    menus: list[MenuContext] = Field(default_factory=list)
    promotions: list[PromotionContext] = Field(default_factory=list)


class ChatRequest(_Base):
    request_id: str | None = None
    message: str = Field(min_length=1, max_length=300)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=10)
    context: ChatContext = Field(default_factory=ChatContext)


class Handoff(_Base):
    type: Literal["whatsapp"] = "whatsapp"
    url: str | None = None


class ChatResponse(_Base):
    reply: str
    intent: str
    confidence: float
    source: Literal["llm", "template", "fallback"]
    handoff: Handoff | None = None
