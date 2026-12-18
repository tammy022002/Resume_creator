from threading import RLock
from uuid import UUID

from app.repositories.base import ResumeAIRepository
from app.schemas.jd import JDAnalysis, JobDescription
from app.schemas.profile import UserProfile
from app.schemas.resume import ResumeVersion


class InMemoryRepository(ResumeAIRepository):
    """Thread-safe ephemeral in-memory repository for Phase 2 development and testing."""

    def __init__(self) -> None:
        self._lock = RLock()
        self._profiles: dict[UUID, UserProfile] = {}
        self._current_profile_id: UUID | None = None
        self._job_descriptions: dict[UUID, JobDescription] = {}
        self._jd_analyses: dict[UUID, JDAnalysis] = {}
        self._resumes: dict[UUID, ResumeVersion] = {}

    def save_profile(self, profile: UserProfile) -> UserProfile:
        with self._lock:
            stored = profile.model_copy(deep=True)
            self._profiles[stored.id] = stored
            self._current_profile_id = stored.id
            return stored.model_copy(deep=True)

    def get_current_profile(self) -> UserProfile | None:
        with self._lock:
            if self._current_profile_id is None:
                return None
            profile = self._profiles.get(self._current_profile_id)
            return profile.model_copy(deep=True) if profile else None

    def get_profile_by_id(self, profile_id: UUID) -> UserProfile | None:
        with self._lock:
            profile = self._profiles.get(profile_id)
            return profile.model_copy(deep=True) if profile else None

    def save_jd(self, jd: JobDescription) -> JobDescription:
        with self._lock:
            stored = jd.model_copy(deep=True)
            self._job_descriptions[stored.id] = stored
            return stored.model_copy(deep=True)

    def get_jd(self, jd_id: UUID) -> JobDescription | None:
        with self._lock:
            jd = self._job_descriptions.get(jd_id)
            return jd.model_copy(deep=True) if jd else None

    def save_jd_analysis(self, analysis: JDAnalysis) -> JDAnalysis:
        with self._lock:
            stored = analysis.model_copy(deep=True)
            self._jd_analyses[stored.jd_id] = stored
            return stored.model_copy(deep=True)

    def get_jd_analysis(self, jd_id: UUID) -> JDAnalysis | None:
        with self._lock:
            analysis = self._jd_analyses.get(jd_id)
            return analysis.model_copy(deep=True) if analysis else None

    def save_resume(self, resume: ResumeVersion) -> ResumeVersion:
        with self._lock:
            stored = resume.model_copy(deep=True)
            self._resumes[stored.id] = stored
            return stored.model_copy(deep=True)

    def list_resumes(self) -> list[ResumeVersion]:
        with self._lock:
            ordered = sorted(
                self._resumes.values(),
                key=lambda item: item.updated_at,
                reverse=True,
            )
            return [item.model_copy(deep=True) for item in ordered]

    def get_resume(self, resume_id: UUID) -> ResumeVersion | None:
        with self._lock:
            resume = self._resumes.get(resume_id)
            return resume.model_copy(deep=True) if resume else None

    def update_resume(self, resume: ResumeVersion) -> ResumeVersion:
        with self._lock:
            if resume.id not in self._resumes:
                raise KeyError(f"Resume '{resume.id}' does not exist.")
            stored = resume.model_copy(deep=True)
            self._resumes[stored.id] = stored
            return stored.model_copy(deep=True)

    def clear(self) -> None:
        """Reset all ephemeral state (useful in automated tests)."""
        with self._lock:
            self._profiles.clear()
            self._current_profile_id = None
            self._job_descriptions.clear()
            self._jd_analyses.clear()
            self._resumes.clear()
