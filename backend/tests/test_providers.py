from app.adapters.mock_llm import MockLLMProvider
from app.exporters.mock_renderer import MockDocumentRenderer
from app.schemas.export import ExportStatus
from app.schemas.jd import JDSourceType, JobDescription
from app.schemas.profile import UserProfile
from app.schemas.resume import ResumeVersion
from tests.conftest import SAMPLE_PROFILE_PAYLOAD


def test_mock_llm_provider_interface_behavior() -> None:
    provider = MockLLMProvider()
    profile = UserProfile(**SAMPLE_PROFILE_PAYLOAD)
    jd = JobDescription(
        title="Backend Engineer",
        company="Acme",
        source_type=JDSourceType.TEXT,
        raw_text="Looking for 4+ years in Python, FastAPI, Docker, and Kubernetes.",
    )

    analysis = provider.analyze_jd(jd)
    assert analysis.is_mock is True
    assert "DEMONSTRATION DATA" in analysis.disclaimer

    match = provider.match_profile(profile, analysis)
    assert match.is_mock is True
    matched_names = {item.skill for item in match.matched_skills}
    assert "Python" in matched_names
    assert "FastAPI" in matched_names

    content = provider.tailor_resume(profile, analysis, match)
    assert content.full_name == profile.full_name
    assert content.suggested_additions

    validation = provider.validate_resume(content)
    assert validation.is_valid is True
    assert validation.is_mock is True


def test_mock_document_renderer_returns_not_implemented() -> None:
    provider = MockLLMProvider()
    renderer = MockDocumentRenderer()
    profile = UserProfile(**SAMPLE_PROFILE_PAYLOAD)
    content = provider.tailor_resume(profile, None, None)
    resume = ResumeVersion(title="Test Resume", content=content)

    assert renderer.render_pdf(resume, "classic-ats").status == ExportStatus.NOT_IMPLEMENTED
    assert renderer.render_docx(resume, "classic-ats").status == ExportStatus.NOT_IMPLEMENTED
    latex = renderer.render_latex(resume, "academic-latex")
    assert latex.status == ExportStatus.NOT_IMPLEMENTED
    assert latex.preview_content is not None
