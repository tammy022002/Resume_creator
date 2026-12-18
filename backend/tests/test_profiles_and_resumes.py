from fastapi.testclient import TestClient

from tests.conftest import SAMPLE_PROFILE_PAYLOAD, make_docx_bytes, make_pdf_bytes


def test_profile_lifecycle(client: TestClient) -> None:
    missing = client.get("/api/v1/profiles/me")
    assert missing.status_code == 404

    created = client.post("/api/v1/profiles", json=SAMPLE_PROFILE_PAYLOAD)
    assert created.status_code == 201
    profile = created.json()["data"]
    assert profile["full_name"] == "Aarav Mehta"
    assert profile["origin"] == "user_provided"

    fetched = client.get("/api/v1/profiles/me")
    assert fetched.status_code == 200
    assert fetched.json()["data"]["id"] == profile["id"]

    updated_payload = {**SAMPLE_PROFILE_PAYLOAD, "headline": "Staff Full-Stack Engineer"}
    updated = client.put("/api/v1/profiles/me", json=updated_payload)
    assert updated.status_code == 200
    assert updated.json()["data"]["id"] == profile["id"]
    assert updated.json()["data"]["headline"] == "Staff Full-Stack Engineer"


def test_resume_upload_pdf_and_docx(client: TestClient) -> None:
    pdf_bytes = make_pdf_bytes("Aarav Mehta\nSenior Software Engineer\nPython FastAPI React")
    pdf_res = client.post(
        "/api/v1/resumes/upload",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert pdf_res.status_code == 201
    data = pdf_res.json()["data"]
    assert data["file_type"] == "pdf"
    assert data["page_count"] == 1
    assert "Aarav Mehta" in data["extracted_text"]

    docx_bytes = make_docx_bytes(["Aarav Mehta", "TypeScript, Next.js, PostgreSQL"])
    docx_res = client.post(
        "/api/v1/resumes/upload",
        files={
            "file": (
                "resume.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert docx_res.status_code == 201
    assert "PostgreSQL" in docx_res.json()["data"]["extracted_text"]


def test_tailor_list_get_update_and_export_resume(client: TestClient) -> None:
    client.post("/api/v1/profiles", json=SAMPLE_PROFILE_PAYLOAD)
    jd_res = client.post(
        "/api/v1/jd/text",
        json={
            "title": "Staff Full-Stack Engineer",
            "company": "Meridian Works",
            "raw_text": "Requires 5+ years with Python, FastAPI, TypeScript, React, Kubernetes, and AWS.",
        },
    )
    jd_id = jd_res.json()["data"]["id"]

    tailor_res = client.post(
        "/api/v1/resumes/tailor",
        json={"jd_id": jd_id, "template_id": "modern-minimal"},
    )
    assert tailor_res.status_code == 201
    tailored_body = tailor_res.json()
    resume = tailored_body["data"]
    assert tailored_body["meta"]["is_mock"] is True
    assert resume["is_mock_tailored"] is True
    assert resume["content"]["summary"]["origin"] == "user_provided"
    assert resume["content"]["suggested_additions"]
    assert resume["content"]["suggested_additions"][0]["origin"] == "ai_suggested"

    listed = client.get("/api/v1/resumes")
    assert listed.status_code == 200
    assert len(listed.json()["data"]) == 1

    fetched = client.get(f"/api/v1/resumes/{resume['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["data"]["id"] == resume["id"]

    updated = client.put(
        f"/api/v1/resumes/{resume['id']}",
        json={"title": "Updated Draft Title", "template_id": "engineering-ats", "status": "in_review"},
    )
    assert updated.status_code == 200
    assert updated.json()["data"]["title"] == "Updated Draft Title"
    assert updated.json()["data"]["template_id"] == "engineering-ats"
    assert updated.json()["data"]["version_number"] == 2

    export_pdf = client.post(f"/api/v1/resumes/{resume['id']}/export", json={"format": "pdf"})
    assert export_pdf.status_code == 200
    assert export_pdf.json()["data"]["status"] == "NOT_IMPLEMENTED"

    export_docx = client.post(f"/api/v1/resumes/{resume['id']}/export", json={"format": "docx"})
    assert export_docx.status_code == 200
    assert export_docx.json()["data"]["status"] == "NOT_IMPLEMENTED"

    export_latex = client.post(f"/api/v1/resumes/{resume['id']}/export", json={"format": "latex"})
    assert export_latex.status_code == 200
    assert export_latex.json()["data"]["status"] == "NOT_IMPLEMENTED"
    assert "documentclass" in export_latex.json()["data"]["preview_content"]


def test_list_templates(client: TestClient) -> None:
    response = client.get("/api/v1/templates")
    assert response.status_code == 200
    templates = response.json()["data"]
    assert len(templates) == 6
    ids = {item["id"] for item in templates}
    assert ids == {
        "classic-ats",
        "modern-minimal",
        "engineering-ats",
        "two-column-modern",
        "academic-latex",
        "professional-latex",
    }
