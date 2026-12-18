from datetime import UTC, datetime
from uuid import UUID, uuid4

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.common import ContentOrigin


class TrackedStatement(BaseModel):
    """Bullet or highlight tracking provenance (user-provided, AI-suggested, or verified)."""

    text: str = Field(default="", max_length=3000)
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Skill(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(default="General", max_length=80)
    proficiency: str | None = Field(default=None, max_length=40)
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Experience(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    role: str = Field(..., min_length=1, max_length=160)
    company: str = Field(..., min_length=1, max_length=160)
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    current: bool = False
    bullets: list[str] = Field(default_factory=list)
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Education(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    degree: str = Field(..., min_length=1, max_length=200)
    institution: str = Field(..., min_length=1, max_length=200)
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    gpa: str = ""
    coursework: str = ""
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Project(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    name: str = Field(..., min_length=1, max_length=160)
    role: str = ""
    tech_stack: list[str] = Field(default_factory=list)
    link: str = ""
    highlights: list[str] = Field(default_factory=list)
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Certification(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    name: str = Field(..., min_length=1, max_length=200)
    issuer: str = ""
    date: str = ""
    credential_id: str = ""
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class Achievement(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    title: str = Field(..., min_length=1, max_length=200)
    issuer: str = ""
    year: str = ""
    description: str = ""
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED


class UserProfileUpsertRequest(BaseModel):
    """Input payload for creating or updating the active user profile."""

    full_name: str = Field(..., min_length=1, max_length=160)
    headline: str = Field(default="", max_length=200)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    location: str = Field(default="", max_length=160)
    linkedin: str = Field(default="", max_length=255)
    github: str = Field(default="", max_length=255)
    website: str = Field(default="", max_length=255)
    summary: str = Field(default="", max_length=3000)
    experience: list[Experience] = Field(default_factory=list)
    education: list[Education] = Field(default_factory=list)
    skills: list[Skill] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)
    certifications: list[Certification] = Field(default_factory=list)
    achievements: list[Achievement] = Field(default_factory=list)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Full name cannot be blank.")
        return cleaned


class UserProfile(UserProfileUpsertRequest):
    """Stored master profile record with UUID and timestamps."""

    id: UUID = Field(default_factory=uuid4)
    origin: ContentOrigin = ContentOrigin.USER_PROVIDED
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
