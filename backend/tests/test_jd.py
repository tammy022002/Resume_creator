from fastapi.testclient import TestClient

from tests.conftest import SAMPLE_PROFILE_PAYLOAD, make_blank_pdf_bytes, make_docx_bytes, make_pdf_bytes


def test_submit_get_and_analyze_jd_text(client: TestClient) -> None:
    create_res = client.post(
        "/api/v1/jd/text",
        json={
            "title": "Staff Full-Stack Engineer",
            "company": "Meridian Works",
            "raw_text": (
                "We seek 5+ years of experience building web apps.\n"
                "- Build interfaces with React, Next.js, and TypeScript.\n"
                "- Design Python and FastAPI microservices using PostgreSQL and Docker."
            ),
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["success"] is True
    jd_id = created["data"]["id"]
    assert created["data"]["source_type"] == "text"
    assert created["data"]["origin"] == "user_provided"

    get_res = client.get(f"/api/v1/jd/{jd_id}")
    assert get_res.status_code == 200
    assert get_res.json()["data"]["id"] == jd_id

    analyze_res = client.post(f"/api/v1/jd/{jd_id}/analyze")
    assert analyze_res.status_code == 200
    body = analyze_res.json()
    assert body["meta"]["is_mock"] is True
    assert body["data"]["is_mock"] is True
    assert "DEMONSTRATION DATA" in body["data"]["disclaimer"]
    assert body["data"]["origin"] == "ai_suggested"
    assert "Python" in body["data"]["required_skills"] + body["data"]["preferred_skills"]


def test_upload_jd_pdf_and_docx(client: TestClient) -> None:
    pdf_bytes = make_pdf_bytes(
        "Senior Backend Engineer\nWe require Python, FastAPI, PostgreSQL, and Docker."
    )
    pdf_res = client.post(
        "/api/v1/jd/upload",
        files={"file": ("backend-jd.pdf", pdf_bytes, "application/pdf")},
        data={"title": "Senior Backend Engineer", "company": "Northstar"},
    )
    assert pdf_res.status_code == 201
    pdf_data = pdf_res.json()["data"]
    assert pdf_data["source_type"] == "pdf"
    assert "FastAPI" in pdf_data["raw_text"]

    docx_bytes = make_docx_bytes(
        ["Frontend Platform Engineer", "Experience with React, TypeScript, and Testing."]
    )
    docx_res = client.post(
        "/api/v1/jd/upload",
        files={
            "file": (
                "frontend-jd.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert docx_res.status_code == 201
    docx_data = docx_res.json()["data"]
    assert docx_data["source_type"] == "docx"
    assert "TypeScript" in docx_data["raw_text"]


def test_invalid_jd_uploads_return_clear_errors(client: TestClient) -> None:
    unsupported = client.post(
        "/api/v1/jd/upload",
        files={"file": ("notes.txt", b"plain text content", "text/plain")},
    )
    assert unsupported.status_code == 415
    assert unsupported.json()["error"]["code"] == "UNSUPPORTED_MEDIA_TYPE"

    empty = client.post(
        "/api/v1/jd/upload",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert empty.status_code == 422
    assert empty.json()["error"]["code"] == "DOCUMENT_PARSE_ERROR"

    corrupted = client.post(
        "/api/v1/jd/upload",
        files={"file": ("broken.pdf", b"not-a-real-pdf-stream", "application/pdf")},
    )
    assert corrupted.status_code == 422
    assert corrupted.json()["error"]["code"] == "DOCUMENT_PARSE_ERROR"

    blank_pdf = client.post(
        "/api/v1/jd/upload",
        files={"file": ("blank.pdf", make_blank_pdf_bytes(), "application/pdf")},
    )
    assert blank_pdf.status_code == 422
    assert blank_pdf.json()["error"]["code"] == "DOCUMENT_PARSE_ERROR"

    corrupted_docx = client.post(
        "/api/v1/jd/upload",
        files={
            "file": (
                "broken.docx",
                b"not-a-zip-docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert corrupted_docx.status_code == 422
    assert corrupted_docx.json()["error"]["code"] == "DOCUMENT_PARSE_ERROR"

    oversized = client.post(
        "/api/v1/jd/upload",
        files={"file": ("huge.pdf", b"%PDF-" + b"0" * (5 * 1024 * 1024 + 10), "application/pdf")},
    )
    assert oversized.status_code == 413
    assert oversized.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_match_profile_against_jd(client: TestClient) -> None:
    jd_res = client.post(
        "/api/v1/jd/text",
        json={
            "title": "Staff Engineer",
            "company": "Meridian Works",
            "raw_text": "Requires 5+ years in Python, FastAPI, TypeScript, React, Kubernetes, and AWS.",
        },
    )
    jd_id = jd_res.json()["data"]["id"]

    # Missing profile returns clear 404
    no_profile = client.post(f"/api/v1/jd/{jd_id}/match")
    assert no_profile.status_code == 404

    client.post("/api/v1/profiles", json=SAMPLE_PROFILE_PAYLOAD)
    match_res = client.post(f"/api/v1/jd/{jd_id}/match")
    assert match_res.status_code == 200
    body = match_res.json()
    assert body["meta"]["is_mock"] is True
    matched = {item["skill"] for item in body["data"]["matched_skills"]}
    missing = {item["skill"] for item in body["data"]["missing_skills"]}
    assert "Python" in matched
    assert "FastAPI" in matched
    assert "Kubernetes" in missing
