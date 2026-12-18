# ResumeAI — Technical Synopsis & Phase Execution Report (Phases 1–3.8)

**Date:** December 18, 2026  
**Project Path:** `resume-ai/`  
**Target Hardware:** MacBook Air M1 (2020), 8 GB RAM, 256 GB SSD (`11 GiB` free after setup)

---

## 1. Summary of Everything Built Technically

### Baseline (Phase 0 Foundation)
- Modular monorepo (`frontend/`, `backend/`, `docs/`, `.gitignore`, `README.md`).
- Reused installed runtimes: **Node.js `v22.22.1`**, **npm `10.9.4`**, **Python `3.12.0`**, **Git `2.44.0`**.
- Created a lightweight backend virtual environment (`--system-site-packages`) to avoid duplicating already-installed packages (`fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`, `python-multipart`, `python-docx`, `pytest`, `httpx`, `reportlab`).
- Centralized configuration (`backend/app/core/config.py`, `frontend/src/lib/config.ts`), `X-Request-ID` middleware, standardized JSON error envelope (`ErrorResponse`), and health endpoint (`/api/v1/health` + `/health`).

### Frontend (Phase 1)
- **Stack:** Next.js `15.5.25` (App Router), React `19`, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS v4, Lucide icons, shadcn/ui utilities (`clsx`, `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-slot`). **56 npm packages total** (`402M` `node_modules`).
- **Design System:** Light (off-white/white) and dark (charcoal/slate) themes with restrained indigo accent (`#4f46e5` / `#6366f1`), `Inter` typography via `next/font/google`, zero-flash theme script, persistent `localStorage` state.
- **Navigation & UX Primitives:** Collapsible desktop sidebar, responsive mobile drawer, breadcrumbs, modal `Dialog`, `Tabs`, `ToastProvider`, `EmptyState`, `LoadingPanel`, and reusable drag-and-drop `FileDropzone`.
- **10 Complete Routes:**
  1. `/` — Landing page (hero with live A4 preview, features, workflow, template showcase, footer)
  2. `/dashboard` — KPIs, recent resumes, recent JDs, master profile summary, activity feed, empty-state preview toggle, reset demo
  3. `/job-description` — Paste text, PDF upload, DOCX upload with validation, loading & error states
  4. `/resume-source` — Upload existing PDF/DOCX resume (with real extracted text preview after Phase 3) vs guided forms
  5. `/profile` — 8-step master profile wizard with add/edit/delete/reorder entries and bullets
  6. `/jd-analysis` — Role requirements, required/preferred skills, responsibilities, qualifications, keywords, explicit mock disclaimer
  7. `/matching` — Matched skills, skills requiring verification, missing skills, relevant experience/projects (**no fake ATS scores**)
  8. `/templates` — 6 visually distinct, `ResizeObserver`-scaled A4 templates (`Classic ATS`, `Modern Minimal`, `Engineering ATS`, `Two Column Modern`, `Academic LaTeX`, `Professional LaTeX`) with filter and full-size modal preview
  9. `/editor` — Split-screen editor with live A4 preview, content editing, add/remove bullets/roles/projects, reorder/hide sections, font & density controls, template switcher, bounded undo/redo (25 snapshots), save draft, clearly labelled mock tailoring control
  10. `/download` — PDF / DOCX / LaTeX export selection, explicit `NOT_IMPLEMENTED` backend status handling, working client-side `.tex` source preview & copy
- **Footprint:** `~769M` total (`node_modules`: `402M`, `.next`: `155M`, `.venv`: `212M`, `tmp_uploads`: `0B`).

### Backend (Phase 2)
- **Architecture:** `app/api/routes/`, `app/api/deps.py`, `app/core/`, `app/schemas/`, `app/services/`, `app/repositories/`, `app/adapters/`, `app/parsers/`, `app/exporters/`, `app/main.py`.
- **16 Registered Routes:**
  - Health: `GET /health`, `GET /api/v1/health`
  - Job Descriptions: `POST /api/v1/jd/text`, `POST /api/v1/jd/upload`, `GET /api/v1/jd/{jd_id}`, `POST /api/v1/jd/{jd_id}/analyze`, `POST /api/v1/jd/{jd_id}/match` *(added in Phase 3)*
  - Profiles: `POST /api/v1/profiles`, `GET /api/v1/profiles/me`, `PUT /api/v1/profiles/me`
  - Resumes: `POST /api/v1/resumes/upload`, `POST /api/v1/resumes/tailor`, `GET /api/v1/resumes`, `GET /api/v1/resumes/{resume_id}`, `PUT /api/v1/resumes/{resume_id}`, `POST /api/v1/resumes/{resume_id}/export`
  - Templates: `GET /api/v1/templates`
- **Pydantic v2 Contracts:** `APIResponse[T]`, `ResponseMeta`, `ErrorResponse`, `ContentOrigin` (`user_provided`, `ai_suggested`, `verified`), `JobDescription`, `JDAnalysis`, `ProfileMatchResult`, `UserProfile`, `Experience`, `Education`, `Project`, `Skill`, `Certification`, `Achievement`, `ResumeContent`, `ResumeVersion`, `Template`, `ExportRequest`, `ExportResponse`.
- **Document Parsing:** Real PDF extraction via `pymupdf 2.3` and DOCX extraction (paragraphs + tables) via `python-docx 1.2.0`, MIME/extension/empty/corrupted/encrypted/size validation (5 MB max), UUID temp filenames, guaranteed deletion in `finally:`.
- **Future Integration Harness (framework-independent interfaces + mocks):**
  - `ResumeAIRepository` → `InMemoryRepository` (thread-safe `RLock`, deep copies, ephemeral)
  - `LLMProvider` → `MockLLMProvider` (deterministic rules, explicit `DEMONSTRATION DATA` disclaimers)
  - `DocumentRenderer` → `MockDocumentRenderer` (explicit `status: "NOT_IMPLEMENTED"`, `.tex` stub preview)
- **Docs:** `docs/API_CONTRACTS.md`, `docs/ARCHITECTURE.md`, `docs/PHASE_3_AUDIT.md`, `docs/PRE_DATABASE_READINESS.md`.

### Full-Stack Integration (Phase 3)
- Extended centralized `frontend/src/lib/api-client.ts` to support JSON + `FormData` multipart uploads with timeout, normalized `ApiClientError`, and request IDs.
- Added exact backend contract mirrors in `frontend/src/types/api.ts`.
- Added pure wire-format mappers in `frontend/src/services/api-mappers.ts` (snake_case ↔ camelCase, UUID-safe ID handling).
- Replaced mock-only calls in `frontend/src/services/resume-service.ts` with real FastAPI calls across all 13 integration points.
- Connected `WorkspaceProvider` to sync health, templates, active profile, and resume versions while preserving user-entered data on failure.
- Added `POST /api/v1/jd/{jd_id}/match` on the backend so profile matching executes server-side.
- Verified loading states, duplicate-submit locks, error banners, toasts, invalid upload errors (`415`), and empty states (`0` resumes, `404` missing profile).

### Audit & Hardening (Phase 3.5)
- Inspected all 16 audit areas (UI consistency, responsiveness, themes, validation, API integration, schemas, abstractions, errors, file handling, types, dependencies, security, M1 8GB RAM performance).
- Fixed 5 genuine defects:
  1. Bounded upload read (`await upload.read(max_size_bytes + 1)`) in `document_parser.py` to prevent RAM spikes on oversized files.
  2. Wrapped `exc.errors()` with `jsonable_encoder()` in `exceptions.py` to prevent `500` crashes on non-JSON-serializable Pydantic `ValueError` contexts.
  3. Replaced wildcard CORS methods/headers with explicit allowlists and added `expose_headers=["X-Request-ID"]` in `main.py`.
  4. Added safe optional-chaining fallbacks for `TEMPLATE_BY_ID` lookups in Dashboard and Download pages.
  5. Initialized `ResumeEditor` state from `activeResume.content` and `activeResume.template_id` when opening a loaded backend draft.

### Pre-Database Readiness & Final Hardening (Phase 3.8)
- Completed full readiness review across frontend verification, data ownership/synchronization, repository abstraction, LLM/extraction-review contract, document rendering independence, security, and M1 8 GB RAM constraints.
- Documented a 15-table PostgreSQL schema proposal with Mermaid ER diagram, primary/foreign keys, `JSONB` strategy, indexing, versioning, cascade rules, and multi-user ownership in `docs/PRE_DATABASE_READINESS.md` (without implementing PostgreSQL yet).
- Applied 3 targeted hardening fixes:
  1. `InMemoryRepository.update_resume()` now raises `KeyError` on missing IDs instead of silently upserting (matching SQL `UPDATE ... WHERE id = :id`).
  2. `ResumeService.tailor()` initializes every new resume independently at `version_number = 1` (instead of global `len(list_resumes()) + 1`), and `update_resume()` uses deep copy updates.
  3. Sanitized incoming `X-Request-ID` header (`^[A-Za-z0-9._-]{1,64}$`) in `main.py` to prevent header/log injection.
- Added 6 regression & contract tests in `backend/tests/test_repository_and_contracts.py` (copy isolation, missing-ID update guard, independent version numbers, Pydantic `ValueError` → `422`, `X-Request-ID` sanitization, and `ContentOrigin` separation).
- Verified `pytest` **`19/19` passed (`0.32s`)**, `tsc --noEmit` **`0` errors**, `next build` **`13/13` static pages (`2.1s`, `0` warnings)**.
- Final readiness verdict: **A. READY FOR PHASE 4.**

---

## 2. Phase-by-Phase Execution Scoreboard (Phases 1–3.8)

> **Important distinction:** In the percentages below, **"Incomplete / Unverified"** distinguishes items that were *environment-blocked / skipped verification* from genuine runtime failures. Features explicitly excluded by your prompts (PostgreSQL, Redis, Docker, Gemini API, auth, binary PDF/DOCX/LaTeX compilation) are **not counted as failures**.

| Phase | Successfully Executed | Not Executed / Failed / Unverified | Status Summary |
| --- | :---: | :---: | --- |
| **Phase 1 — Complete Frontend** | **~95%** | **~5%** | All 10 pages, 6 A4 templates, theme, navigation, wizard, editor, and build passed. Visual Chrome check was skipped (`DevToolsActivePort` missing) and ESLint was intentionally omitted to save disk. |
| **Phase 2 — Backend Foundation** | **~98%** | **~2%** | All endpoints, parsers, schemas, interfaces, mocks, docs, and pytest tests passed (`12/12` in Phase 2). Only minor issue: `pymupdf 2.3` emits 5 internal SWIG deprecation warnings on Python 3.12 and pulled `onnxruntime` (~212M venv). |
| **Phase 3 — Frontend–Backend Integration** | **~92%** | **~8%** | All 13 API integration points connected, `tsc --noEmit` clean, `next build` clean, backend `pytest` `13/13`, and live HTTP E2E journey passed. Interactive browser click-through (real DOM/CSS/CORS in Chrome) could not be executed because Chrome remote debugging is disabled. |
| **Phase 3.5 — Architecture & Quality Audit** | **~94%** | **~6%** | All 16 audit areas inspected, 5 genuine defects fixed, all tests/builds re-verified (`13 passed`, `0 TS errors`, `0 build warnings`, `0B` temp files), and `docs/PHASE_3_AUDIT.md` produced. Visual screenshot verification in Chrome remained unrun. |
| **Phase 3.8 — Pre-Database Readiness & Hardening** | **~96%** | **~4%** | Complete 15-table PostgreSQL schema proposal, data ownership model, LLM/rendering readiness, security & M1 checks, 3 hardening fixes, 6 new regression tests (`19/19` passing), and `docs/PRE_DATABASE_READINESS.md` delivered. Automated Chrome visual check remained unavailable (13-step manual checklist documented). |

### Overall Assessment (Phases 1–3.8 Combined)
- **Successfully executed:** **~95%** of requested in-scope work.
- **Unresolved / unverified (currently):** **~5%** — primarily automated interactive browser verification (UI click-through, responsive visual check, light/dark visual check in Chrome) plus non-blocking tech debt (large `profile-wizard.tsx` / `resume-editor.tsx` files, no ESLint, SWIG warnings from `pymupdf 2.3`).
- **Currently failing automated checks:** **0%** (`pytest`: `19/19` passed, `tsc --noEmit`: `0` errors, `next build`: `13/13` static pages with `0` warnings, live E2E API checks: all passed).

---

## 3. What Failed Along the Way & Why (Including Resolution)

| Item | Where | Why It Failed | Final Status |
| --- | --- | --- | --- |
| Unknown route 404 returned FastAPI default JSON instead of standard error envelope | Phase 0 (`exceptions.py`) | Handler caught `fastapi.HTTPException` instead of `starlette.exceptions.HTTPException` | **Fixed** |
| `.venv/bin/pytest` command not found | Phase 0 | `--system-site-packages` venv delegates binaries to global Python; must invoke `.venv/bin/python -m pytest` | **Fixed / Documented** |
| `npm install` hung in sandbox & `next/font/google` failed in sandbox | Phases 0–1 | Sandbox disables outbound network access (`ENOTFOUND fonts.googleapis.com`) | **Resolved** (run with network access; cached builds now work offline) |
| Loopback `curl`/`fetch` timed out across sandbox commands | Phases 0 & 3 | Sandbox isolates network loopback | **Resolved** (ran live E2E verification script outside sandbox) |
| `/resume-source` returned HTTP 404 despite existing `.html` file | Phase 1 | Missing from `app-paths-manifest.json` due to inferred monorepo root lockfile (`/Users/tanmaykale/package-lock.json`) | **Fixed** (`outputFileTracingRoot` in `next.config.ts` + clean rebuild) |
| `pip install pymupdf` failed in sandbox | Phase 2 | No network in sandbox; also pulled `onnxruntime` transitively | **Resolved** (installed outside sandbox; disk impact noted in audit) |
| `FutureWarning: fitz API is deprecated` | Phase 2 (`document_parser.py`) | `pymupdf 2.3` deprecates `import fitz` | **Fixed** (`import pymupdf`) |
| Unbounded `await upload.read()` before size check | Phase 3.5 (`document_parser.py`) | Could spike memory on 8 GB RAM if a huge file is uploaded | **Fixed** (`upload.read(max_size_bytes + 1)`) |
| Potential `500` on Pydantic validation errors with `ValueError` in `ctx` | Phase 3.5 (`exceptions.py`) | Raw `exc.errors()` passed to `JSONResponse` without JSON encoding | **Fixed** (`jsonable_encoder(exc.errors())`) |
| Wildcard CORS methods/headers & unexposed `X-Request-ID` | Phase 3.5 (`main.py`) | Browser JS could not read `x-request-id` header cross-origin | **Fixed** (explicit lists + `expose_headers=["X-Request-ID"]`) |
| Unsafe `TEMPLATE_BY_ID[id]` lookup | Phase 3.5 (Dashboard & Download) | Would throw runtime `TypeError` for an unknown backend template ID | **Fixed** (optional chaining fallback) |
| Editor ignored loaded `activeResume.content` on mount | Phase 3.5 (`resume-editor.tsx`) | State always initialized from `storedProfile` | **Fixed** (prefers `activeResume.content` & `template_id`) |
| `update_resume()` silently upserted missing IDs | Phase 3.8 (`in_memory.py`) | Dict assignment did not enforce row existence like SQL `UPDATE` | **Fixed** (raises `KeyError` + tested) |
| `version_number` incremented across different resumes | Phase 3.8 (`resume_service.py`) | Used `len(list_resumes()) + 1` instead of per-resume versioning | **Fixed** (new resumes start at `1` + deep copy update + tested) |
| Unvalidated `X-Request-ID` header | Phase 3.8 (`main.py`) | Accepted arbitrary characters/newlines (log/header injection risk) | **Fixed** (regex allowlist max 64 chars + tested) |
| Automated Chrome browser verification | Phases 0, 1, 3, 3.5, 3.8 | Chrome remote debugging is not enabled (`DevToolsActivePort` missing) | **Still Unverified** (13-step manual checklist documented) |
| `pymupdf 2.3` SWIG `DeprecationWarning` (5 warnings) | Phases 2–3.8 | Internal C-extension warning on Python 3.12 | **Open (Non-blocking, upstream)** |

---

## 4. Explicitly Out-of-Scope Items (Not Failures)

These were intentionally **not implemented** per Phase 0–3.8 requirements:
- PostgreSQL + SQLAlchemy + Alembic persistent database (currently `InMemoryRepository` + `localStorage`).
- Redis, Celery, or background workers.
- Docker / production deployment infrastructure.
- Real Gemini API / live LLM analysis, matching, and tailoring (currently `MockLLMProvider`).
- User authentication / multi-user tenant isolation.
- Automated parsing of uploaded resume text into structured `UserProfile` form fields.
- Real binary PDF, DOCX, or server-compiled LaTeX rendering (currently `MockDocumentRenderer` returning `NOT_IMPLEMENTED`; client-side `.tex` source preview works).

---

## 5. Key Files Reference

- Architecture: `docs/ARCHITECTURE.md`
- API Contracts: `docs/API_CONTRACTS.md`
- Phase 3.5 Audit: `docs/PHASE_3_AUDIT.md`
- Phase 3.8 Pre-Database Readiness: `docs/PRE_DATABASE_READINESS.md`
- Setup & Run Commands: `README.md`
- Synopsis: `synopsis.md`
