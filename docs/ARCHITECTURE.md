# ResumeAI — System Architecture

## 1. Overview

ResumeAI is a modular monorepo powering an AI-assisted resume creation and job-description tailoring web application.

**Phase 0** establishes the minimal, extensible foundation connecting a Next.js App Router frontend to a FastAPI backend without introducing databases, caches, containers, authentication, or live LLM calls.

## 2. Repository Structure

```text
resume-ai/
├── frontend/                   # Next.js (App Router) + React + TypeScript + Tailwind + shadcn/ui
│   └── src/
│       ├── app/                # Routes, layout, global error boundary, 404 page
│       ├── components/
│       │   ├── ui/             # shadcn/ui primitives (Button, Badge, Card)
│       │   └── backend-status-card.tsx
│       └── lib/                # Centralized config, typed API client, errors, health service
├── backend/                    # Python 3.12 + FastAPI + Pydantic v2 + Uvicorn
│   ├── app/
│   │   ├── api/                # Central router & versioned endpoints (/api/v1)
│   │   ├── core/               # Settings, logging, exception hierarchy & handlers
│   │   ├── schemas/            # Pydantic v2 request/response contracts
│   │   ├── services/           # Reserved: domain business logic
│   │   ├── providers/          # Reserved: LLM & document engine abstractions
│   │   ├── db/                 # Reserved: SQLAlchemy models, sessions, Alembic
│   │   └── main.py             # FastAPI app factory, CORS, request ID middleware
│   └── tests/                  # Automated backend tests (pytest + TestClient)
└── docs/
    └── ARCHITECTURE.md
```

## 3. Hardware & Local Development Optimizations

Targeted for **MacBook Air M1 (2020), 8GB RAM, 256GB SSD**:

- **No Docker / Redis / Postgres in Phase 0**: zero background daemons consuming RAM.
- **System-reusing backend `.venv`**: created with `--system-site-packages` on this machine to reuse installed Python 3.12 packages (`fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`, `httpx`, `pytest`) without duplicating storage.
- **Minimal frontend dependency footprint**: only core Next.js, React, Tailwind CSS v4, Lucide icons, and shadcn/ui utilities (`clsx`, `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-slot`).
- **npm flags**: `--no-audit --no-fund --prefer-offline` to keep installs fast and lightweight.
- **Memory-conscious tip**: avoid running heavy builds simultaneously while running `next dev`.

## 4. Shared API Contract & Configuration

| Concern | Backend (`backend/app/core/config.py`) | Frontend (`frontend/src/lib/config.ts`) |
| --- | --- | --- |
| Base URL | `HOST=127.0.0.1`, `PORT=8000` | `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000` |
| API Version Prefix | `API_V1_PREFIX=/api/v1` | `NEXT_PUBLIC_API_V1_PREFIX=/api/v1` |
| Health Endpoint | `GET /api/v1/health` | `fetchBackendHealth()` -> `GET {v1BaseUrl}/health` |
| Timeout | Managed by client/proxy | `NEXT_PUBLIC_API_TIMEOUT_MS=8000` |
| Request Correlation | `X-Request-ID` middleware | Reads `x-request-id` header into `ApiClientError` |

### Health Response (`GET /api/v1/health`)

```json
{
  "status": "ok",
  "service": "ResumeAI API",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-18T16:30:00Z"
}
```

### CORS

Configured through `CORS_ORIGINS` (supports JSON array or comma-separated string). Defaults allow `http://localhost:3000` and `http://127.0.0.1:3000`.

## 5. Error-Handling Conventions

All backend error responses (`AppException`, `StarletteHTTPException`, `RequestValidationError`, and unhandled exceptions) return one normalized envelope:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Not Found",
    "details": null,
    "request_id": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

On the frontend, `apiRequest()` in `frontend/src/lib/api-client.ts`:
1. Parses JSON safely and checks `isApiErrorEnvelope(data)`.
2. Throws a typed `ApiClientError` preserving `code`, `message`, `status`, `details`, and `requestId`.
3. Maps network failures to `NETWORK_ERROR` and aborted timeouts to `REQUEST_TIMEOUT`.
4. Surfaces unexpected UI errors via `src/app/error.tsx` and missing routes via `src/app/not-found.tsx`.

## 6. Future Extension Points

The architecture cleanly isolates future phases without refactoring Phase 0 code:

```mermaid
flowchart LR
  UI["Next.js Frontend"] --> Client["Typed API Client"]
  Client --> API["FastAPI /api/v1 Routers"]
  API --> Services["Services Layer"]
  Services --> DB["DB Layer (SQLAlchemy + Alembic)"]
  Services --> LLM["LLM Provider Interface"]
  Services --> Docs["Document Engine Interface"]
  DB --> PG["PostgreSQL"]
  LLM --> Gemini["Gemini Adapter"]
  Docs --> Renderers["PDF / DOCX / LaTeX"]
```

### Database Layer (`backend/app/db/`)
- Add `DATABASE_URL` to `Settings` (already noted in `.env.example`).
- Place SQLAlchemy declarative base, async/sync engine factory, and `get_db()` FastAPI dependency in `app/db/session.py`.
- Add `app/db/models/` and initialize Alembic migrations (`alembic/`) pointing at `Base.metadata`.

### LLM Provider Abstraction (`backend/app/providers/`)
- Define a `Protocol` / abstract base class (e.g., `LLMProvider`) specifying structured generation methods.
- Implement a concrete `GeminiProvider` adapter behind `LLM_PROVIDER=gemini` and `GEMINI_API_KEY`.
- Inject the active provider into `app/services/` via FastAPI dependencies so tests can substitute a deterministic fake provider with zero network calls.

### Document Engines (`backend/app/providers/` or `backend/app/services/export/`)
- Define a common renderer interface accepting canonical Pydantic resume schemas.
- Add independent adapters for PDF, DOCX, and LaTeX so export formats evolve without modifying core API routes or domain models.

### Authentication (Future)
- Introduce auth middleware/dependencies under `app/api/deps.py` and keep `/api/v1/health` public.
- Extend `apiClient` in the frontend to attach bearer tokens or credentials in a single centralized place.
