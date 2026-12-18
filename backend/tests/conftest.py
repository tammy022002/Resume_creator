from io import BytesIO

import docx
import pytest
from fastapi.testclient import TestClient
from reportlab.pdfgen import canvas

from app.api.deps import get_repository
from app.main import app
from app.repositories.in_memory import InMemoryRepository


@pytest.fixture()
def repo() -> InMemoryRepository:
    instance = get_repository()
    assert isinstance(instance, InMemoryRepository)
    instance.clear()
    yield instance
    instance.clear()


@pytest.fixture()
def client(repo: InMemoryRepository) -> TestClient:
    return TestClient(app)


def make_pdf_bytes(text: str) -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer)
    y = 780
    for line in text.splitlines():
        pdf.drawString(50, y, line)
        y -= 16
    pdf.save()
    return buffer.getvalue()


def make_blank_pdf_bytes() -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer)
    pdf.showPage()
    pdf.save()
    return buffer.getvalue()


def make_docx_bytes(lines: list[str]) -> bytes:
    document = docx.Document()
    for line in lines:
        document.add_paragraph(line)
    buffer = BytesIO()
    document.save(buffer)
    return buffer.getvalue()


SAMPLE_PROFILE_PAYLOAD = {
    "full_name": "Aarav Mehta",
    "headline": "Senior Full-Stack Software Engineer",
    "email": "aarav.mehta@example.com",
    "phone": "+91 98201 44510",
    "location": "Bengaluru, India",
    "summary": "Full-stack engineer with 6+ years building TypeScript, React, Python, and FastAPI systems.",
    "experience": [
        {
            "role": "Senior Software Engineer",
            "company": "Northstar Cloud Systems",
            "location": "Bengaluru, India",
            "start_date": "2023-01",
            "current": True,
            "bullets": [
                "Built FastAPI services backed by PostgreSQL with automated testing and GitHub Actions."
            ],
        }
    ],
    "education": [
        {
            "degree": "B.Tech in Computer Science",
            "institution": "NIT Karnataka",
            "start_date": "2016",
            "end_date": "2020",
        }
    ],
    "skills": [
        {"name": "Python", "category": "Languages"},
        {"name": "FastAPI", "category": "Backend"},
        {"name": "TypeScript", "category": "Languages"},
        {"name": "React", "category": "Frontend"},
    ],
    "projects": [
        {
            "name": "DocFlow",
            "tech_stack": ["Next.js", "FastAPI", "PostgreSQL"],
            "highlights": ["Schema-driven resume template engine."],
        }
    ],
    "certifications": [],
    "achievements": [],
}
