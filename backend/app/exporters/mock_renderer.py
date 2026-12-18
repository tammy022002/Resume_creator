from app.exporters.base import DocumentRenderer
from app.schemas.export import ExportFormat, ExportResponse, ExportStatus
from app.schemas.resume import ResumeVersion


class MockDocumentRenderer(DocumentRenderer):
    """Mock renderer returning explicit NOT_IMPLEMENTED status for actual rendering."""

    def render_pdf(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        return ExportResponse(
            resume_id=resume.id,
            format=ExportFormat.PDF,
            template_id=template_id,
            status=ExportStatus.NOT_IMPLEMENTED,
            message="PDF binary rendering is not implemented in Phase 2.",
        )

    def render_docx(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        return ExportResponse(
            resume_id=resume.id,
            format=ExportFormat.DOCX,
            template_id=template_id,
            status=ExportStatus.NOT_IMPLEMENTED,
            message="DOCX binary rendering is not implemented in Phase 2.",
        )

    def render_latex(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        return ExportResponse(
            resume_id=resume.id,
            format=ExportFormat.LATEX,
            template_id=template_id,
            status=ExportStatus.NOT_IMPLEMENTED,
            message="LaTeX compilation is not implemented in Phase 2.",
            preview_content=(
                f"% Mock LaTeX preview stub for {resume.content.full_name} "
                f"(template: {template_id})\n"
                "\\documentclass[10pt,a4paper]{article}\n"
                "\\begin{document}\n"
                f"\\section*{{{resume.content.full_name}}}\n"
                "\\end{document}\n"
            ),
        )
