from uuid import UUID

from fastapi import UploadFile

from app.adapters.llm_base import LLMProvider
from app.core.config import Settings
from app.core.exceptions import NotFoundError
from app.parsers.document_parser import parse_uploaded_document
from app.repositories.base import ResumeAIRepository
from app.schemas.jd import (
    JDAnalysis,
    JDSourceType,
    JDTextCreateRequest,
    JobDescription,
    ProfileMatchResult,
)


class JDService:
    def __init__(
        self,
        repository: ResumeAIRepository,
        llm_provider: LLMProvider,
        settings: Settings,
    ) -> None:
        self._repo = repository
        self._llm = llm_provider
        self._settings = settings

    def create_from_text(self, payload: JDTextCreateRequest) -> JobDescription:
        jd = JobDescription(
            title=payload.title,
            company=payload.company,
            source_type=JDSourceType.TEXT,
            raw_text=payload.raw_text,
            character_count=len(payload.raw_text),
        )
        return self._repo.save_jd(jd)

    async def create_from_upload(
        self,
        upload: UploadFile,
        *,
        title: str | None = None,
        company: str | None = None,
    ) -> JobDescription:
        parsed = await parse_uploaded_document(
            upload,
            temp_dir=self._settings.temp_upload_dir,
            max_size_bytes=self._settings.max_upload_size_bytes,
        )
        inferred_title = (title or "").strip() or parsed.file_name.rsplit(".", 1)[0]
        jd = JobDescription(
            title=inferred_title,
            company=(company or "").strip() or "Target Company",
            source_type=JDSourceType(parsed.file_type),
            file_name=parsed.file_name,
            content_type=parsed.content_type,
            file_size_bytes=parsed.file_size_bytes,
            raw_text=parsed.extracted_text,
            character_count=len(parsed.extracted_text),
        )
        return self._repo.save_jd(jd)

    def get_by_id(self, jd_id: UUID) -> JobDescription:
        jd = self._repo.get_jd(jd_id)
        if jd is None:
            raise NotFoundError(f"Job description '{jd_id}' was not found.")
        return jd

    def analyze(self, jd_id: UUID) -> JDAnalysis:
        jd = self.get_by_id(jd_id)
        analysis = self._llm.analyze_jd(jd)
        return self._repo.save_jd_analysis(analysis)

    def match_profile(self, jd_id: UUID, profile_id: UUID | None = None) -> ProfileMatchResult:
        jd = self.get_by_id(jd_id)
        profile = (
            self._repo.get_profile_by_id(profile_id)
            if profile_id is not None
            else self._repo.get_current_profile()
        )
        if profile is None:
            raise NotFoundError(
                "No active profile found. Create one via POST /api/v1/profiles before matching."
            )
        analysis = self._repo.get_jd_analysis(jd.id) or self._llm.analyze_jd(jd)
        self._repo.save_jd_analysis(analysis)
        return self._llm.match_profile(profile, analysis)
