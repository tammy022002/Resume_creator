from abc import ABC, abstractmethod

from app.schemas.export import ExportResponse
from app.schemas.resume import ResumeVersion


class DocumentRenderer(ABC):
    """Framework-independent interface for PDF, DOCX, and LaTeX rendering engines."""

    @abstractmethod
    def render_pdf(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        """Render a resume version into a PDF artifact."""

    @abstractmethod
    def render_docx(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        """Render a resume version into a DOCX artifact."""

    @abstractmethod
    def render_latex(self, resume: ResumeVersion, template_id: str) -> ExportResponse:
        """Render a resume version into LaTeX source or compiled PDF."""
