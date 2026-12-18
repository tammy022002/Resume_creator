# ResumeAI — API Contracts (Phase 2)

Interactive Swagger docs: `http://127.0.0.1:8000/docs`  
ReDoc: `http://127.0.0.1:8000/redoc`  
OpenAPI JSON: `http://127.0.0.1:8000/api/v1/openapi.json`

> **Phase 2 Scope:** All endpoints operate on an ephemeral in-memory repository (`InMemoryRepository`), real PDF/DOCX extraction (`PyMuPDF` + `python-docx`), and deterministic mock adapters (`MockLLMProvider`, `MockDocumentRenderer`). Uploaded files are deleted immediately after text extraction.

---

## Standard Envelopes

### Success (`APIResponse<T>`)

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": {
    "request_id": "550e8400-e29b-41d4-a716-446655440000",
    "timestamp": "2026-12-18T17:00:00Z",
    "is_mock": false,
    "disclaimer": null
  }
}
```

### Error (`ErrorResponse`)

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found.",
    "details": null,
    "request_id": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### Content Provenance (`ContentOrigin`)

All structured statements and records carry an explicit origin:
- `user_provided` — factual input entered directly by the user.
- `ai_suggested` — demonstration/mock suggestion kept separate from user facts.
- `verified` — suggestion confirmed by the user.

---

## Endpoints

### 1. Health

- `GET /health`
- `GET /api/v1/health`

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "ResumeAI API",
  "version": "0.2.0",
  "environment": "development",
  "timestamp": "2026-12-18T17:00:00Z"
}
```

---

### 2. Job Descriptions

#### `POST /api/v1/jd/text`
Submit pasted job description text.

**Request:**
```json
{
  "title": "Staff Full-Stack Engineer",
  "company": "Meridian Works",
  "raw_text": "We need 5+ years of experience with TypeScript, React, Next.js, Python, FastAPI, and PostgreSQL."
}
```

**Response (`201 Created`):** `APIResponse<JobDescription>`

#### `POST /api/v1/jd/upload`
Multipart upload (`file`: PDF/DOCX, optional `title`, optional `company`).

- Rejects unsupported extensions or mismatched MIME types with `415 UNSUPPORTED_MEDIA_TYPE`.
- Rejects files over 5 MB with `413 PAYLOAD_TOO_LARGE`.
- Rejects empty, encrypted, or corrupted documents with `422 DOCUMENT_PARSE_ERROR`.

#### `GET /api/v1/jd/{jd_id}`
Retrieve stored job description by UUID (`404` if missing).

#### `POST /api/v1/jd/{jd_id}/analyze`
Runs **mock** deterministic analysis via `MockLLMProvider`.

**Response (`200 OK`):** `APIResponse<JDAnalysis>` with `meta.is_mock: true` and explicit demonstration disclaimer.

#### `POST /api/v1/jd/{jd_id}/match`
Compares the active master profile (or optional `?profile_id=<uuid>`) against the JD analysis via `MockLLMProvider`. Returns matched skills, missing skills, skills requiring verification, and relevant experience/project IDs **without synthetic ATS scores**.

**Response (`200 OK`):** `APIResponse<ProfileMatchResult>` with `meta.is_mock: true`.

```json
{
  "success": true,
  "message": "Mock job description analysis completed.",
  "data": {
    "id": "uuid",
    "jd_id": "uuid",
    "job_title": "Staff Full-Stack Engineer",
    "company": "Meridian Works",
    "experience_requirement": "5+ years of relevant software engineering experience (sample parse)",
    "required_skills": ["Python", "FastAPI", "TypeScript", "React"],
    "preferred_skills": ["Next.js", "PostgreSQL"],
    "responsibilities": ["..."],
    "qualifications": ["..."],
    "keywords": ["Python", "FastAPI", "API Contracts"],
    "origin": "ai_suggested",
    "is_mock": true,
    "disclaimer": "DEMONSTRATION DATA: Produced by MockLLMProvider using deterministic rules. This is NOT genuine Gemini or LLM analysis."
  },
  "meta": {
    "is_mock": true,
    "disclaimer": "DEMONSTRATION DATA: ..."
  }
}
```

---

### 3. Profiles

#### `POST /api/v1/profiles`
Create the active master `UserProfile` (`201 Created`).

**Request:**
```json
{
  "full_name": "Aarav Mehta",
  "headline": "Senior Full-Stack Engineer",
  "email": "aarav.mehta@example.com",
  "phone": "+91 98201 44510",
  "location": "Bengaluru, India",
  "summary": "Full-stack engineer with 6+ years building web applications.",
  "experience": [
    {
      "role": "Senior Software Engineer",
      "company": "Northstar Cloud Systems",
      "start_date": "2023-01",
      "current": true,
      "bullets": ["Built FastAPI services backed by PostgreSQL."]
    }
  ],
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "NIT Karnataka",
      "start_date": "2016",
      "end_date": "2020"
    }
  ],
  "skills": [
    { "name": "Python", "category": "Languages" },
    { "name": "FastAPI", "category": "Backend" }
  ],
  "projects": [],
  "certifications": [],
  "achievements": []
}
```

#### `GET /api/v1/profiles/me`
Fetch active master profile (`404` if none created yet).

#### `PUT /api/v1/profiles/me`
Update active master profile (creates one if none exists yet).

---

### 4. Resumes

#### `POST /api/v1/resumes/upload`
Multipart upload (`file`: PDF/DOCX). Returns `APIResponse<ResumeUploadResponse>` with extracted text, character count, and page count (for PDF).

#### `POST /api/v1/resumes/tailor`
Creates a mock-tailored `ResumeVersion` keeping user facts verbatim and storing mock suggestions in `content.suggested_additions` (`origin: "ai_suggested"`) and gaps in `content.items_requiring_verification`.

**Request:**
```json
{
  "profile_id": null,
  "jd_id": "uuid-optional",
  "template_id": "modern-minimal",
  "title": "Staff Full-Stack — Meridian Works"
}
```

#### `GET /api/v1/resumes`
List all stored resume versions ordered most recent first.

#### `GET /api/v1/resumes/{resume_id}`
Retrieve a specific resume version (`404` if missing).

#### `PUT /api/v1/resumes/{resume_id}`
Update title, template, status (`draft` | `in_review` | `ready`), or `ResumeContent`. Increments `version_number` and re-runs structural validation.

---

### 5. Templates

#### `GET /api/v1/templates`
Returns the 6 templates matching the Phase 1 frontend gallery (`classic-ats`, `modern-minimal`, `engineering-ats`, `two-column-modern`, `academic-latex`, `professional-latex`).

---

### 6. Export

#### `POST /api/v1/resumes/{resume_id}/export`

**Request:**
```json
{
  "format": "pdf",
  "template_id": "modern-minimal"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "PDF binary rendering is not implemented in Phase 2.",
  "data": {
    "resume_id": "uuid",
    "format": "pdf",
    "template_id": "modern-minimal",
    "status": "NOT_IMPLEMENTED",
    "message": "PDF binary rendering is not implemented in Phase 2.",
    "preview_content": null,
    "is_mock": true,
    "disclaimer": "MOCK EXPORTER: Actual server-side PDF/DOCX/LaTeX compilation engines will be connected in a later phase."
  },
  "meta": {
    "is_mock": true,
    "disclaimer": "MOCK EXPORTER: ..."
  }
}
```

For `format: "latex"`, `data.preview_content` includes a minimal mock `.tex` stub while keeping `status: "NOT_IMPLEMENTED"`.

---

## Frontend Alignment Notes

| Frontend type (`src/types/resume.ts`) | Backend schema (`backend/app/schemas/`) |
| --- | --- |
| `ResumeProfile` | `UserProfile` / `UserProfileUpsertRequest` |
| `JobDescriptionInput` | `JobDescription` |
| `JobDescriptionAnalysis` | `JDAnalysis` |
| `ResumeMatchReport` | `ProfileMatchResult` |
| `TemplateMetadata` | `Template` |
| `ExportFormat` | `ExportFormat` |
