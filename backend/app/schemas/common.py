from datetime import UTC, datetime
from enum import StrEnum
from typing import Any, Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class ContentOrigin(StrEnum):
    """Distinguishes factual user input, AI suggestions, and user-verified items."""

    USER_PROVIDED = "user_provided"
    AI_SUGGESTED = "ai_suggested"
    VERIFIED = "verified"


class ResponseMeta(BaseModel):
    """Metadata envelope attached to every standard APIResponse."""

    request_id: str | None = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(UTC))
    is_mock: bool = False
    disclaimer: str | None = None


class APIResponse(BaseModel, Generic[T]):
    """Reusable generic success response wrapper."""

    success: bool = True
    message: str = "OK"
    data: T
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


class ErrorDetail(BaseModel):
    """Standardized error payload returned by all API error responses."""

    code: str = Field(..., examples=["NOT_FOUND"])
    message: str = Field(..., examples=["Resource not found."])
    details: Any | None = None
    request_id: str | None = None


class ErrorResponse(BaseModel):
    """Top-level error response envelope."""

    error: ErrorDetail
