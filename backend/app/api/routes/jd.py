from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Request, UploadFile, status

from app.adapters.mock_llm import MOCK_DISCLAIMER
from app.api.deps import build_response, get_jd_service
from app.schemas.common import APIResponse, ErrorResponse
from app.schemas.jd import JDAnalysis, JDTextCreateRequest, JobDescription, ProfileMatchResult
from app.services.jd_service import JDService

router = APIRouter(prefix="/jd", tags=["job-descriptions"])


@router.post(
    "/text",
    response_model=APIResponse[JobDescription],
    status_code=status.HTTP_201_CREATED,
    summary="Submit pasted job description text",
    responses={422: {"model": ErrorResponse, "description": "Validation failed"}},
)
def create_jd_text(
    payload: JDTextCreateRequest,
    request: Request,
    service: JDService = Depends(get_jd_service),
) -> APIResponse[JobDescription]:
    jd = service.create_from_text(payload)
    return build_response(request, jd, message="Job description saved.")


@router.post(
    "/upload",
    response_model=APIResponse[JobDescription],
    status_code=status.HTTP_201_CREATED,
    summary="Upload job description PDF or DOCX",
    description="Extracts text using PyMuPDF (PDF) or python-docx (DOCX). Temporary files are deleted immediately after parsing.",
    responses={
        400: {"model": ErrorResponse, "description": "Invalid filename or upload"},
        413: {"model": ErrorResponse, "description": "File exceeds size limit"},
        415: {"model": ErrorResponse, "description": "Unsupported file type"},
        422: {"model": ErrorResponse, "description": "Empty or corrupted document"},
    },
)
async def upload_jd(
    request: Request,
    file: UploadFile = File(..., description="PDF or DOCX job description file"),
    title: str | None = Form(default=None, description="Optional job title override"),
    company: str | None = Form(default=None, description="Optional company name"),
    service: JDService = Depends(get_jd_service),
) -> APIResponse[JobDescription]:
    jd = await service.create_from_upload(file, title=title, company=company)
    return build_response(request, jd, message="Job description uploaded and parsed.")


@router.get(
    "/{jd_id}",
    response_model=APIResponse[JobDescription],
    summary="Retrieve a job description by ID",
    responses={404: {"model": ErrorResponse, "description": "Job description not found"}},
)
def get_jd(
    jd_id: UUID,
    request: Request,
    service: JDService = Depends(get_jd_service),
) -> APIResponse[JobDescription]:
    jd = service.get_by_id(jd_id)
    return build_response(request, jd)


@router.post(
    "/{jd_id}/analyze",
    response_model=APIResponse[JDAnalysis],
    summary="Analyze job description (mock demonstration)",
    description="Runs deterministic keyword extraction through MockLLMProvider. Output is explicitly marked as demonstration data.",
    responses={404: {"model": ErrorResponse, "description": "Job description not found"}},
)
def analyze_jd(
    jd_id: UUID,
    request: Request,
    service: JDService = Depends(get_jd_service),
) -> APIResponse[JDAnalysis]:
    analysis = service.analyze(jd_id)
    return build_response(
        request,
        analysis,
        message="Mock job description analysis completed.",
        is_mock=True,
        disclaimer=MOCK_DISCLAIMER,
    )


@router.post(
    "/{jd_id}/match",
    response_model=APIResponse[ProfileMatchResult],
    summary="Match active user profile against job description (mock)",
    description="Compares the active profile against the JD analysis via MockLLMProvider without generating synthetic ATS scores.",
    responses={404: {"model": ErrorResponse, "description": "Job description or profile not found"}},
)
def match_jd_profile(
    jd_id: UUID,
    request: Request,
    profile_id: UUID | None = None,
    service: JDService = Depends(get_jd_service),
) -> APIResponse[ProfileMatchResult]:
    result = service.match_profile(jd_id, profile_id=profile_id)
    return build_response(
        request,
        result,
        message="Mock profile matching completed.",
        is_mock=True,
        disclaimer=result.disclaimer,
    )
