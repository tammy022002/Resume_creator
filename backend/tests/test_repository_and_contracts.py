from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.repositories.in_memory import InMemoryRepository
from app.schemas.common import ContentOrigin
from app.schemas.jd import JDSourceType, JobDescription
from app.schemas.profile import UserProfile
from app.schemas.resume import ResumeContent, ResumeVersion
from tests.conftest import SAMPLE_PROFILE_PAYLOAD


def test_repository_returns_isolated_copies_no_accidental_mutation() -> None:
    repo = InMemoryRepository()
    profile = UserProfile(**SAMPLE_PROFILE_PAYLOAD)
    saved_profile = repo.save_profile(profile)

    # Mutate both input object and returned object
    profile.full_name = "Mutated Input"
    saved_profile.full_name = "Mutated Return"
    saved_profile.skills[0].name = "MUTATED_SKILL"

    reloaded = repo.get_current_profile()
    assert reloaded is not None
    assert reloaded.full_name == "Aarav Mehta"
    assert reloaded.skills[0].name == "Python"

    jd = JobDescription(
        title="Backend Engineer",
        company="Acme",
        source_type=JDSourceType.TEXT,
        raw_text="Python FastAPI PostgreSQL backend engineering role with testing.",
    )
    saved_jd = repo.save_jd(jd)
    saved_jd.title = "Mutated JD"
    assert repo.get_jd(jd.id).title == "Backend Engineer"  # type: ignore[union-attr]


def test_repository_update_resume_rejects_missing_id() -> None:
    repo = InMemoryRepository()
    ghost = ResumeVersion(
        id=uuid4(),
        title="Non-existent",
        content=ResumeContent(full_name="Ghost User"),
    )
    with pytest.raises(KeyError):
        repo.update_resume(ghost)


def test_independent_resume_versions_start_at_one(client: TestClient) -> None:
    client.post("/api/v1/profiles", json=SAMPLE_PROFILE_PAYLOAD)

    first = client.post("/api/v1/resumes/tailor", json={"template_id": "classic-ats"}).json()["data"]
    second = client.post("/api/v1/resumes/tailor", json={"template_id": "modern-minimal"}).json()["data"]

    assert first["version_number"] == 1
    assert second["version_number"] == 1
    assert first["id"] != second["id"]

    # Updating first must not affect second
    updated_first = client.put(
        f"/api/v1/resumes/{first['id']}",
        json={"title": "Edited First Draft"},
    ).json()["data"]
    reloaded_second = client.get(f"/api/v1/resumes/{second['id']}").json()["data"]

    assert updated_first["version_number"] == 2
    assert reloaded_second["version_number"] == 1
    assert reloaded_second["title"] != "Edited First Draft"


def test_validation_error_with_value_error_returns_422_not_500(client: TestClient) -> None:
    # Blank title triggers Pydantic field_validator ValueError in ctx
    res = client.post(
        "/api/v1/jd/text",
        json={"title": "   ", "company": "Acme", "raw_text": "x" * 40},
    )
    assert res.status_code == 422
    body = res.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert isinstance(body["error"]["details"], list)


def test_malicious_request_id_header_is_sanitized(client: TestClient) -> None:
    bad_id = "bad\r\ninjected-header-" + ("x" * 100)
    res = client.get("/api/v1/health", headers={"X-Request-ID": bad_id})
    assert res.status_code == 200
    assert res.headers["x-request-id"] != bad_id
    assert len(res.headers["x-request-id"]) <= 64

    good_id = "trace-1234.ok_test"
    res2 = client.get("/api/v1/health", headers={"X-Request-ID": good_id})
    assert res2.headers["x-request-id"] == good_id


def test_provenance_origin_enum_distinction(client: TestClient) -> None:
    client.post("/api/v1/profiles", json=SAMPLE_PROFILE_PAYLOAD)
    jd = client.post(
        "/api/v1/jd/text",
        json={
            "title": "Senior Engineer",
            "company": "Meridian",
            "raw_text": "Seeking 5+ years in Python, FastAPI, Docker, and Kubernetes.",
        },
    ).json()["data"]

    tailored = client.post(
        "/api/v1/resumes/tailor",
        json={"jd_id": jd["id"], "template_id": "engineering-ats"},
    ).json()["data"]

    assert tailored["content"]["summary"]["origin"] == ContentOrigin.USER_PROVIDED
    assert all(
        item["origin"] == ContentOrigin.AI_SUGGESTED
        for item in tailored["content"]["suggested_additions"]
    )
