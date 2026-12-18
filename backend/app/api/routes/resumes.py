from uuid import UUID

from fastapi import APIRouter, Depends, File, Request, UploadFile, status

from app.adapters.mock_llm import MOCK_DISCLAIMER
from app.api.deps import build_response, get_export_service, get_resume_service
from app.schemas.common import APIResponse, ErrorResponse
from app.schemas.export import ExportRequest, ExportResponse
from app.schemas.resume import (
    ResumeTailorRequest,
    ResumeUpdateRequest,
    ResumeUploadResponse,
    ResumeVersion,
)
from app.services.export_service import ExportService
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resumes", tags=["resumes"])


@router.post(
    "/upload",
    response_model=APIResponse[ResumeUploadResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Upload resume PDF or DOCX for text extraction",
    description="Validates file type/size, extracts text via PyMuPDF or python-docx, and removes the temporary file immediately.",
    responses={
        400: {"model": ErrorResponse, "description": "Invalid filename or upload"},
        413: {"model": ErrorResponse, "description": "File exceeds size limit"},
        415: {"model": ErrorResponse, "description": "Unsupported file type"},
        422: {"model": ErrorResponse, "description": "Empty or corrupted document"},
    },
)
async def upload_resume(
    request: Request,
    file: UploadFile = File(..., description="PDF or DOCX resume file"),
    service: ResumeService = Depends(get_resume_service),
) -> APIResponse[ResumeUploadResponse]:
    result = await service.upload_resume(file)
    return build_response(request, result, message="Resume uploaded and parsed.")


@router.post(
    "/tailor",
    response_model=APIResponse[ResumeVersion],
    status_code=status.HTTP_201_CREATED,
    summary="Generate mock-tailored resume draft",
    description=(
        "Uses MockLLMProvider to keep user-provided facts strictly separated from "
        "demonstration AI suggestions and skills needing verification."
    ),
    responses={
        400: {"model": ErrorResponse, "description": "Unknown template ID"},
        404: {"model": ErrorResponse, "description": "Profile or JD not found"},
    },
)
def tailor_resume(
    payload: ResumeTailorRequest,
    request: Request,
    service: ResumeService = Depends(get_resume_service),
) -> APIResponse[ResumeVersion]:
    resume = service.tailor(payload)
    return build_response(
        request,
        resume,
        message="Mock tailored resume draft created.",
        is_mock=True,
        disclaimer=MOCK_DISCLAIMER,
    )


@router.get(
    "",
    response_model=APIResponse[list[ResumeVersion]],
    summary="List stored resume versions",
)
def list_resumes(
    request: Request,
    service: ResumeService = Depends(get_resume_service),
) -> APIResponse[list[ResumeVersion]]:
    resumes = service.list_resumes()
    return build_response(request, resumes)


@router.get(
    "/{resume_id}",
    response_model=APIResponse[ResumeVersion],
    summary="Retrieve a resume version by ID",
    responses={404: {"model": ErrorResponse, "description": "Resume not found"}},
)
def get_resume(
    resume_id: UUID,
    request: Request,
    service: ResumeService = Depends(get_resume_service),
) -> APIResponse[ResumeVersion]:
    resume = service.get_resume(resume_id)
    return build_response(request, resume)


@router.put(
    "/{resume_id}",
    response_model=APIResponse[ResumeVersion],
    summary="Update an existing resume version",
    responses={
        400: {"model": ErrorResponse, "description": "Unknown template ID"},
        404: {"model": ErrorResponse, "description": "Resume not found"},
    },
)
def update_resume(
    resume_id: UUID,
    payload: ResumeUpdateRequest,
    request: Request,
    service: ResumeService = Depends(get_resume_service),
) -> APIResponse[ResumeVersion]:
    resume = service.update_resume(resume_id, payload)
    return build_response(request, resume, message="Resume version updated.")


@router.post(
    "/{resume_id}/export",
    response_model=APIResponse[ExportResponse],
    summary="Request resume export (mock NOT_IMPLEMENTED renderer)",
    description="Demonstrates the export contract using MockDocumentRenderer, explicitly returning status=NOT_IMPLEMENTED.",
    responses={
        400: {"model": ErrorResponse, "description": "Unknown template ID"},
        404: {"model": ErrorResponse, "description": "Resume not found"},
    },
)
def export_resume(
    resume_id: UUID,
    payload: ExportRequest,
    request: Request,
    service: ExportService = Depends(get_export_service),
) -> APIResponse[ExportResponse]:
    result = service.export_resume(resume_id, payload)
    return build_response(
        request,
        result,
        message=result.message,
        is_mock=True,
        disclaimer=result.disclaimer,
    )
