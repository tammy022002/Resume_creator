from datetime import UTC, datetime
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, Field


class ExportFormat(StrEnum):
    PDF = "pdf"
    DOCX = "docx"
    LATEX = "latex"


class ExportStatus(StrEnum):
    NOT_IMPLEMENTED = "NOT_IMPLEMENTED"


class ExportRequest(BaseModel):
    """Request payload for exporting a resume version."""

    format: ExportFormat = ExportFormat.PDF
    template_id: str | None = None


class ExportResponse(BaseModel):
    """Mock renderer response explicitly reporting NOT_IMPLEMENTED for binary export."""

    resume_id: UUID
    format: ExportFormat
    template_id: str
    status: ExportStatus = ExportStatus.NOT_IMPLEMENTED
    message: str
    preview_content: str | None = None
    is_mock: bool = True
    disclaimer: str = (
        "MOCK EXPORTER: Actual server-side PDF/DOCX/LaTeX compilation engines "
        "will be connected in a later phase."
    )
    requested_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
