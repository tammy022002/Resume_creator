# ResumeAI — Phase 3.5 Architecture & Quality Audit

**Audit Date:** December 18, 2026  
**Scope:** Full-stack audit of Phases 0–3 (Next.js frontend, FastAPI backend, API contracts, security, abstractions, and MacBook Air M1 8GB RAM performance).  
**Excluded (per scope):** No new features, no UI redesign, no PostgreSQL, Gemini, Redis, or Docker introduced.

---

## 1. Executive Summary

ResumeAI has a clean, well-separated monorepo foundation connecting a 10-page Next.js App Router frontend to a versioned FastAPI backend with real PDF/DOCX text extraction, strict Pydantic v2 schemas, framework-independent provider interfaces, and consistent error envelopes. All 13 backend tests, strict TypeScript typechecking, and the Next.js production build pass with zero errors.

Six genuine defects were identified and fixed during this audit (bounded file-upload memory reading, safe JSON encoding of Pydantic validation errors, explicit CORS methods/headers with `X-Request-ID` exposure, defensive template metadata lookups in Dashboard/Download, and loading `activeResume.content` when opening a backend draft in the Editor).

---

## 2. Actual vs. Simulated Functionality

| Capability | Status | Actual Implementation |
| --- | --- | --- |
| Frontend UI (10 routes, light/dark themes, A4 previews) | **Real** | Next.js 15 App Router, React 19, Tailwind CSS v4, 6 distinct A4 templates |
| Backend routing, DI, CORS, request IDs, error envelopes | **Real** | FastAPI + Pydantic v2 + Starlette middleware |
| PDF & DOCX upload validation and text extraction | **Real** | `pymupdf` (PDF) + `python-docx` (DOCX), immediate temp file deletion |
| Client-side LaTeX `.tex` source preview & copy | **Real** | `buildLatexSourcePreview()` in `frontend/src/lib/latex-export.ts` |
| Profile / JD / Resume storage | **Ephemeral** | `InMemoryRepository` (resets on restart) + browser `localStorage` |
| JD analysis & keyword extraction | **Simulated (Mock)** | `MockLLMProvider.analyze_jd()` — deterministic rules, explicitly labelled `is_mock: true` |
| Resume-to-JD skill matching | **Simulated (Mock)** | `MockLLMProvider.match_profile()` — deterministic comparison, no fake ATS scores |
| Resume tailoring & validation | **Simulated (Mock)** | `MockLLMProvider.tailor_resume()` — keeps user facts separate from mock suggestions |
| Binary PDF / DOCX / compiled LaTeX export | **Not Implemented** | `MockDocumentRenderer` explicitly returns `status: "NOT_IMPLEMENTED"` |
| Authentication & multi-user isolation | **Not Implemented** | Deferred to a later phase |

---

## 3. Implemented Features (Audited)

- **Frontend pages (all 10 verified HTTP 200):** `/`, `/dashboard`, `/job-description`, `/resume-source`, `/profile` (8-step wizard), `/jd-analysis`, `/matching`, `/templates` (6 templates), `/editor` (split-screen with undo/redo), `/download`.
- **Global UX:** Persistent light/dark theme (zero-flash init script), collapsible desktop sidebar, responsive mobile drawer, breadcrumbs, accessible modal dialogs, toast notifications, loading panels, empty states, and inline API error banners.
- **Backend API (16 routes including `/health` alias):** Health, JD text/upload/get/analyze/match, resume upload/tailor/list/get/update/export, profile create/get/update, and template catalog.
- **Provenance tracking:** `ContentOrigin` enum (`user_provided`, `ai_suggested`, `verified`) cleanly separates user facts from mock AI suggestions across schemas and UI.

---

## 4. Working User Journeys

Verified end-to-end against live FastAPI (`127.0.0.1:8000`) and Next.js (`127.0.0.1:3016`) servers in Phase 3:

1. Open `/` and `/dashboard` → backend health dot reports online, empty states render cleanly before data creation.
2. Submit pasted JD (`POST /api/v1/jd/text`) or upload PDF/DOCX (`POST /api/v1/jd/upload`) → backend returns UUID & extracted text.
3. Upload existing PDF/DOCX resume (`POST /api/v1/resumes/upload`) → extracts text, reports character/page count, deletes temp file immediately (`tmp_uploads/` verified empty).
4. Create/update master profile through 8-step wizard (`POST /api/v1/profiles`, `PUT /api/v1/profiles/me`).
5. Inspect mock JD analysis (`POST /api/v1/jd/{id}/analyze`) with explicit `DEMONSTRATION DATA` disclaimer.
6. Run deterministic profile matching (`POST /api/v1/jd/{id}/match`) with zero synthetic ATS scores.
7. Generate mock-tailored resume (`POST /api/v1/resumes/tailor`) separating `suggested_additions` from user-provided facts.
8. Select among 6 A4 templates loaded from `GET /api/v1/templates`.
9. Edit resume content, bullets, section order, font/spacing, undo/redo, and save updated version (`PUT /api/v1/resumes/{id}` increments `version_number`).
10. Request PDF/DOCX/LaTeX export (`POST /api/v1/resumes/{id}/export`) → receives explicit `NOT_IMPLEMENTED` response; `.tex` source preview can be viewed and copied locally.

---

## 5. Defects Found & Fixed During This Audit

*(Plus earlier build/test defects caught in Phases 0–3 for complete traceability.)*

### Fixed in Phase 3.5

1. **Unbounded file upload read in memory (`backend/app/parsers/document_parser.py`):**  
   `await upload.read()` previously buffered the entire file before checking the 5 MB limit — risky on 8GB RAM. Changed to `await upload.read(max_size_bytes + 1)` to cap memory usage immediately.
2. **Potential 500 crash on Pydantic validation errors (`backend/app/core/exceptions.py`):**  
   `RequestValidationError.errors()` can embed non-JSON-serializable `ValueError` instances inside `ctx`. Wrapped `exc.errors()` with `fastapi.encoders.jsonable_encoder()`.
3. **Overly permissive CORS & unexposed `X-Request-ID` (`backend/app/main.py`):**  
   Replaced wildcard `allow_methods=["*"]` / `allow_headers=["*"]` with explicit allowlists and added `expose_headers=["X-Request-ID"]` so browsers can read correlation IDs cross-origin.
4. **Unsafe template metadata lookup (`frontend/src/app/dashboard/page.tsx` & `download/page.tsx`):**  
   Added optional chaining fallbacks (`TEMPLATE_BY_ID[id]?.name ?? id`) to prevent runtime `TypeError` if an unexpected template ID is returned.
5. **Editor ignored loaded backend resume on mount (`frontend/src/components/editor/resume-editor.tsx`):**  
   Initialized editor state from `activeResume.content` and `activeResume.template_id` when a backend draft is selected, rather than always initializing from `storedProfile`.

### Fixed in Earlier Phases

- **Phase 0:** `handle_http_exception` caught `fastapi.HTTPException` instead of `starlette.exceptions.HTTPException` (fixed so unknown routes return standard 404 envelope).
- **Phase 1:** `/resume-source` was omitted from `.next/server/app-paths-manifest.json` due to workspace root lockfile inference (fixed via `outputFileTracingRoot` in `next.config.ts` and clean rebuild).
- **Phase 2:** Replaced deprecated `import fitz` with `import pymupdf` in `document_parser.py`.

---

## 6. Test & Build Results (Post-Audit)

| Check | Command | Result |
| --- | --- | --- |
| Backend unit & API tests | `.venv/bin/python -m pytest -v` | **13 passed in 0.35s** (5 internal SWIG deprecation warnings from `pymupdf 2.3`, none from app code) |
| Frontend TypeScript strict check | `npm --prefix frontend run typecheck` | **0 errors** |
| Frontend production build | `npm --prefix frontend run build` | **Compiled in 2.6s, 13/13 static pages, 0 warnings** |
| Temporary upload cleanup | `ls -la backend/tmp_uploads` | **Empty (`0B`)** |

---

## 7. Remaining Limitations

1. **No database persistence:** Backend restarts clear all profiles, JDs, and resume versions.
2. **Single-user model:** `/api/v1/profiles/me` assumes one global profile in memory; no auth or tenant isolation exists yet.
3. **No visual browser automation run:** Chrome remote debugging was unavailable (`DevToolsActivePort` not found), so responsive/theme checks were verified via code/CSS inspection and HTTP/SSR smoke tests rather than screenshots.
4. **No structured resume parsing into wizard fields:** Uploading a PDF/DOCX resume extracts clean raw text, not structured Experience/Education objects.
5. **No binary PDF/DOCX/compiled LaTeX output yet:** Export returns `NOT_IMPLEMENTED`.
6. **ESLint not installed:** Deferred to preserve disk space; strict `tsc --noEmit` + `next build` enforce type/syntax safety.

---

## 8. Architectural Weaknesses & Technical Debt

- **Large React client components:** `profile-wizard.tsx` (1,110 lines) and `resume-editor.tsx` (880 lines) should be decomposed into per-step / per-section subcomponents before Phase 4 adds AI inline suggestions.
- **No React Error Boundary inside individual workspace tabs:** Only root `src/app/error.tsx` exists; wrapping the A4 preview or editor pane separately would contain rare rendering failures.
- **Single-process `InMemoryRepository` singleton:** Uses `RLock`, which is thread-safe within one Uvicorn worker, not across multi-worker deployments (`--workers > 1`).
- **Basic keyword matching in `MockLLMProvider`:** Substring matching can false-positive on very short terms; acceptable for mock Phase 2/3, must be replaced by structured LLM evaluation + token matching later.
- **No request rate limiting:** Upload and mock-analysis endpoints have no rate limiting (acceptable locally, required before public deployment).
- **Content-Security-Policy header missing:** `layout.tsx` contains one tiny inline `themeInitScript` (`dangerouslySetInnerHTML`) for flash-free dark mode; safe today (static string literal, zero user input), should use a nonce when CSP headers are added in production.

---

## 9. Dependencies & Purpose

### Frontend (`56` packages, `402M` `node_modules`, `155M` `.next`)
- `next`, `react`, `react-dom`: App Router SSR/static framework.
- `tailwindcss`, `@tailwindcss/postcss`, `postcss`: Tailwind CSS v4 design tokens & dark mode.
- `lucide-react`: Crisp icon set.
- `clsx`, `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-slot`: shadcn/ui primitives & variants.
- `typescript`, `@types/*`: Strict static typing.
- **Unnecessary dependencies found:** **None.**

### Backend (`212M` `.venv` with `--system-site-packages`)
- `fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`, `python-dotenv`, `python-multipart`: API framework, config, validation, multipart uploads.
- `pymupdf` (`2.3`): PDF text extraction (note: pulls `onnxruntime` as a transitive dependency in v2.3, which explains most of the `212M` venv footprint).
- `python-docx`: DOCX paragraph & table extraction.
- `pytest`, `httpx`, `reportlab` (dev/test): Automated testing and synthetic PDF test fixtures.
- **Optimization note:** If disk space becomes tight again, pinning `pymupdf<2` or reusing the already-installed `pdfplumber` avoids `onnxruntime` (~60–90 MB saved). Keep as-is unless disk pressure occurs, since `pymupdf` was explicitly requested and passes all tests.

---

## 10. Hardware & Performance Assessment (MacBook Air M1, 8GB RAM)

- **Disk usage:** `node_modules` (`402M`) + `.next` (`155M`) + `.venv` (`212M`) + `tmp_uploads` (`0B`) = **`~769M` total**. Free disk on `/` is **`11 GiB`**.
- **Build & test speed:** `next build` finishes in **2.6s**, `pytest` finishes in **0.35s**.
- **RAM hygiene:** Zero background daemons (no Docker/Postgres/Redis). Undo/redo history in `ResumeEditor` is bounded to 25 snapshots. File uploads are capped at `max_upload_size_bytes + 1` in RAM.
- **Recommendation:** Avoid running `next build` concurrently with `next dev`; monitor free disk before installing PostgreSQL or LaTeX (`TeX Live` can exceed 2–4 GB — prefer a lightweight engine or server-side container later).

---

## 11. Future Integration Points

### Database (`PostgreSQL + SQLAlchemy + Alembic`)
- **Swap point:** Implement `SQLAlchemyRepository(ResumeAIRepository)` under `backend/app/repositories/` and update `get_repository()` in `backend/app/api/deps.py`.
- **Config:** Add `database_url: str | None = None` to `Settings` in `backend/app/core/config.py` (commented placeholder already exists in `.env.example`).
- **Schema readiness:** Every Pydantic entity already uses `UUID` primary keys and UTC `created_at` / `updated_at` timestamps; zero route signature changes required.

### Gemini LLM (`GeminiProvider`)
- **Swap point:** Implement `GeminiProvider(LLMProvider)` under `backend/app/adapters/` implementing `analyze_jd`, `match_profile`, `tailor_resume`, and `validate_resume`; swap inside `get_llm_provider()` in `backend/app/api/deps.py`.
- **Config:** Add `llm_provider` and `gemini_api_key` to `Settings` (never expose to frontend).
- **Guardrail:** Preserve `ContentOrigin` (`user_provided` vs `ai_suggested` vs `verified`) so Gemini suggestions never silently overwrite factual resume history.

### Document Rendering (`PDF / DOCX / LaTeX`)
- **Swap point:** Implement concrete renderer(s) conforming to `DocumentRenderer` (`render_pdf`, `render_docx`, `render_latex`) under `backend/app/exporters/` and swap inside `get_document_renderer()` in `backend/app/api/deps.py`.
- **API response:** Extend `ExportResponse` with a download stream/signed URL field while updating `docs/API_CONTRACTS.md` and `frontend/src/types/api.ts`.
- **Reuse:** Keep `frontend/src/lib/latex-export.ts` as the fast local `.tex` preview generator.

---

## 12. Project Owner Approval Checklist

- [ ] Confirm Phase 0–3 scope (10 frontend pages, 16 backend endpoints, 6 A4 templates) meets expectations.
- [ ] Acknowledge that AI analysis/matching/tailoring and binary exports are currently **mock / `NOT_IMPLEMENTED`**, and data is ephemeral in memory.
- [ ] Approve splitting `profile-wizard.tsx` and `resume-editor.tsx` into smaller modules (optional cleanup before Phase 4).
- [ ] Manually spot-check light/dark mode and mobile drawer in Chrome (since automated Chrome debugging was unavailable).
- [ ] Decide on disk-space headroom (**11 GiB free**) before authorizing Phase 4 (PostgreSQL vs SQLite local dev, Gemini API, and rendering engine choices).
