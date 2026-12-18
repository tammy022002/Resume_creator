from abc import ABC, abstractmethod

from app.schemas.jd import JDAnalysis, JobDescription, ProfileMatchResult
from app.schemas.profile import UserProfile
from app.schemas.resume import ResumeContent, ResumeValidationResult


class LLMProvider(ABC):
    """Framework-independent interface for future Gemini / LLM adapters."""

    @abstractmethod
    def analyze_jd(self, jd: JobDescription) -> JDAnalysis:
        """Extract structured requirements, skills, and keywords from a JD."""

    @abstractmethod
    def match_profile(
        self, profile: UserProfile, analysis: JDAnalysis
    ) -> ProfileMatchResult:
        """Compare a user profile against an analyzed job description."""

    @abstractmethod
    def tailor_resume(
        self,
        profile: UserProfile,
        analysis: JDAnalysis | None,
        match_result: ProfileMatchResult | None,
    ) -> ResumeContent:
        """Produce a tailored draft keeping user facts separate from suggestions."""

    @abstractmethod
    def validate_resume(self, content: ResumeContent) -> ResumeValidationResult:
        """Validate resume completeness and structural quality."""
