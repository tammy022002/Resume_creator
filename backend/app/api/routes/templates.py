from fastapi import APIRouter, Depends, Request

from app.api.deps import build_response, get_template_service
from app.schemas.common import APIResponse
from app.schemas.resume import Template
from app.services.template_service import TemplateService

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get(
    "",
    response_model=APIResponse[list[Template]],
    summary="List available resume templates",
    description="Returns the six template definitions aligned with the ResumeAI frontend gallery.",
)
def list_templates(
    request: Request,
    service: TemplateService = Depends(get_template_service),
) -> APIResponse[list[Template]]:
    templates = service.list_templates()
    return build_response(request, templates, is_mock=True)
