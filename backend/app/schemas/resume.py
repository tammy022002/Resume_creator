from datetime import UTC, datetime
from enum import StrEnum
from uuid import UUID, uuid4

from pydantic import BaseModel, Field

from app.schemas.common import ContentOrigin
from app.schemas.profile import (
    Achievement,
    Certification,
    Education,
    Experience,
    Project,
    Skill,
    TrackedStatement,
)


class ResumeStatus(StrEnum):
    DRAFT = "draft"
    IN_REVIEW = "in_review"
    READY = "ready"


class TemplateCategory(StrEnum):
    ATS = "ATS"
    MODERN = "Modern"
    LATEX = "LaTeX"


class Template(BaseModel):
    """Resume layout template metadata aligned with the frontend gallery."""

    id: str
    name: str
    category: TemplateCategory
    description: str
    best_for: str
    layout_label: str
    font_label: str
    is_mock: bool = True


class ResumeContent(BaseModel):
    """Structured resume document keeping user facts distinct from AI suggestions."""

    full_name: str
    headline: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    website: str = ""
    summary: TrackedStatement = Field(
        default_factory=lambda: TrackedStatement(text="", origin=ContentOrigin.USER_PROVIDED)
    )
    experience: list[Experience] = Field(default_factory=list)
    education: list[Education] = Field(default_factory=list)
    skills: list[Skill] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)
    certifications: list[Certification] = Field(default_factory=list)
    achievements: list[Achievement] = Field(default_factory=list)
    suggested_additions: list[TrackedStatement] = Field(
        default_factory=list,
        description="Explicitly separated AI-suggested items awaiting user verification.",
    )
    items_requiring_verification: list[str] = Field(
        default_factory=list,
        description="Skills or claims requiring explicit user confirmation before finalizing.",
    )


class ResumeValidationResult(BaseModel):
    """Structural sanity check result from MockLLMProvider."""

    is_valid: bool
    warnings: list[str] = Field(default_factory=list)
    missing_sections: list[str] = Field(default_factory=list)
    is_mock: bool = True
    disclaimer: str = "DEMONSTRATION DATA: Rule-based validation via MockLLMProvider."


class ResumeVersion(BaseModel):
    """Versioned resume draft persisted in memory for Phase 2."""

    id: UUID = Field(default_factory=uuid4)
    profile_id: UUID | None = None
    jd_id: UUID | None = None
    title: str
    target_role: str = ""
    company: str = ""
    template_id: str = "modern-minimal"
    version_number: int = 1
    status: ResumeStatus = ResumeStatus.DRAFT
    content: ResumeContent
    validation: ResumeValidationResult | None = None
    is_mock_tailored: bool = False
    disclaimer: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(UTC))


class ResumeTailorRequest(BaseModel):
    """Request body for mock resume tailoring."""

    profile_id: UUID | None = None
    jd_id: UUID | None = None
    template_id: str = "modern-minimal"
    title: str | None = Field(default=None, max_length=160)


class ResumeUpdateRequest(BaseModel):
    """Request body for updating an existing resume draft."""

    title: str | None = Field(default=None, min_length=1, max_length=160)
    template_id: str | None = None
    status: ResumeStatus | None = None
    content: ResumeContent | None = None


class ResumeUploadResponse(BaseModel):
    """Result returned after extracting text from an uploaded PDF or DOCX resume."""

    upload_id: UUID = Field(default_factory=uuid4)
    file_name: str
    content_type: str
    file_size_bytes: int
    file_type: str
    extracted_text: str
    character_count: int
    page_count: int | None = None
    warning: str | None = None
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
