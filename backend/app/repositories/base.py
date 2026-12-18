from abc import ABC, abstractmethod
from uuid import UUID

from app.schemas.jd import JDAnalysis, JobDescription
from app.schemas.profile import UserProfile
from app.schemas.resume import ResumeVersion


class ResumeAIRepository(ABC):
    """Storage-agnostic repository interface (future PostgreSQL/SQLAlchemy drop-in)."""

    @abstractmethod
    def save_profile(self, profile: UserProfile) -> UserProfile:
        """Create or update the active user profile."""

    @abstractmethod
    def get_current_profile(self) -> UserProfile | None:
        """Retrieve the active user profile, if one exists."""

    @abstractmethod
    def get_profile_by_id(self, profile_id: UUID) -> UserProfile | None:
        """Retrieve a specific profile by UUID."""

    @abstractmethod
    def save_jd(self, jd: JobDescription) -> JobDescription:
        """Store a submitted or uploaded job description."""

    @abstractmethod
    def get_jd(self, jd_id: UUID) -> JobDescription | None:
        """Retrieve a job description by UUID."""

    @abstractmethod
    def save_jd_analysis(self, analysis: JDAnalysis) -> JDAnalysis:
        """Store an analysis result linked to a job description."""

    @abstractmethod
    def get_jd_analysis(self, jd_id: UUID) -> JDAnalysis | None:
        """Retrieve the latest analysis for a job description."""

    @abstractmethod
    def save_resume(self, resume: ResumeVersion) -> ResumeVersion:
        """Persist a new resume version."""

    @abstractmethod
    def list_resumes(self) -> list[ResumeVersion]:
        """List all stored resume versions ordered most recent first."""

    @abstractmethod
    def get_resume(self, resume_id: UUID) -> ResumeVersion | None:
        """Retrieve a resume version by UUID."""

    @abstractmethod
    def update_resume(self, resume: ResumeVersion) -> ResumeVersion:
        """Update an existing resume version."""
