from functools import lru_cache
from typing import Any

from fastapi import Depends, Request

from app.adapters.llm_base import LLMProvider
from app.adapters.mock_llm import MockLLMProvider
from app.core.config import Settings, get_settings
from app.exporters.base import DocumentRenderer
from app.exporters.mock_renderer import MockDocumentRenderer
from app.repositories.base import ResumeAIRepository
from app.repositories.in_memory import InMemoryRepository
from app.schemas.common import APIResponse, ResponseMeta
from app.services.export_service import ExportService
from app.services.jd_service import JDService
from app.services.profile_service import ProfileService
from app.services.resume_service import ResumeService
from app.services.template_service import TemplateService


@lru_cache
def get_repository() -> ResumeAIRepository:
    """Singleton ephemeral in-memory repository (swap to SQLAlchemy in future phase)."""
    return InMemoryRepository()


@lru_cache
def get_llm_provider() -> LLMProvider:
    """Return active LLMProvider adapter (MockLLMProvider in Phase 2)."""
    return MockLLMProvider()


@lru_cache
def get_document_renderer() -> DocumentRenderer:
    """Return active DocumentRenderer adapter (MockDocumentRenderer in Phase 2)."""
    return MockDocumentRenderer()


@lru_cache
def get_template_service() -> TemplateService:
    return TemplateService()


def get_jd_service(
    repo: ResumeAIRepository = Depends(get_repository),
    llm: LLMProvider = Depends(get_llm_provider),
    settings: Settings = Depends(get_settings),
) -> JDService:
    return JDService(repository=repo, llm_provider=llm, settings=settings)


def get_profile_service(
    repo: ResumeAIRepository = Depends(get_repository),
) -> ProfileService:
    return ProfileService(repository=repo)


def get_resume_service(
    repo: ResumeAIRepository = Depends(get_repository),
    llm: LLMProvider = Depends(get_llm_provider),
    templates: TemplateService = Depends(get_template_service),
    settings: Settings = Depends(get_settings),
) -> ResumeService:
    return ResumeService(
        repository=repo,
        llm_provider=llm,
        template_service=templates,
        settings=settings,
    )


def get_export_service(
    resumes: ResumeService = Depends(get_resume_service),
    renderer: DocumentRenderer = Depends(get_document_renderer),
    templates: TemplateService = Depends(get_template_service),
) -> ExportService:
    return ExportService(
        resume_service=resumes,
        renderer=renderer,
        template_service=templates,
    )


def build_response(
    request: Request,
    data: Any,
    *,
    message: str = "OK",
    is_mock: bool = False,
    disclaimer: str | None = None,
) -> APIResponse[Any]:
    return APIResponse(
        success=True,
        message=message,
        data=data,
        meta=ResponseMeta(
            request_id=getattr(request.state, "request_id", None),
            is_mock=is_mock,
            disclaimer=disclaimer,
        ),
    )
