from uuid import UUID

from app.core.exceptions import BadRequestError
from app.exporters.base import DocumentRenderer
from app.schemas.export import ExportFormat, ExportRequest, ExportResponse
from app.services.resume_service import ResumeService
from app.services.template_service import TemplateService


class ExportService:
    def __init__(
        self,
        resume_service: ResumeService,
        renderer: DocumentRenderer,
        template_service: TemplateService,
    ) -> None:
        self._resumes = resume_service
        self._renderer = renderer
        self._templates = template_service

    def export_resume(self, resume_id: UUID, payload: ExportRequest) -> ExportResponse:
        resume = self._resumes.get_resume(resume_id)
        template_id = payload.template_id or resume.template_id
        if not self._templates.exists(template_id):
            raise BadRequestError(
                f"Unknown template_id '{template_id}'. Check GET /api/v1/templates."
            )

        if payload.format == ExportFormat.PDF:
            return self._renderer.render_pdf(resume, template_id)
        if payload.format == ExportFormat.DOCX:
            return self._renderer.render_docx(resume, template_id)
        return self._renderer.render_latex(resume, template_id)
