# ResumeAI

AI-powered resume creation and job-description tailoring web application.

**Current status:** **Phases 0–3.8 complete — Ready for Phase 4 (PostgreSQL)**.  
The full 10-page Next.js frontend and 16-endpoint FastAPI backend are integrated end-to-end using ephemeral in-memory repositories (`InMemoryRepository`), real PDF/DOCX text extraction (`PyMuPDF` + `python-docx`), and clearly labelled mock adapters (`MockLLMProvider`, `MockDocumentRenderer`).

> **Note:** No PostgreSQL, Redis, Docker, authentication, or live Gemini LLM calls are enabled yet. AI analysis/matching/tailoring return demonstration data, and binary PDF/DOCX/compiled LaTeX exports explicitly return `NOT_IMPLEMENTED` (a client-side `.tex` source preview is available).

---

## Project Structure

```text
Resume_creator/
├── frontend/      # Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide
├── backend/       # Python 3.12, FastAPI, Pydantic v2, Uvicorn, PyMuPDF, python-docx
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_CONTRACTS.md
│   ├── PHASE_3_AUDIT.md
│   └── PRE_DATABASE_READINESS.md
├── synopsis.md    # Phase-by-phase technical synopsis & execution report
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Git**
- **Node.js** `22+` (verified on `v22.22.1`) and **npm** `10+`
- **Python** `3.12` (verified on `3.12.0`)

---

## 1. Clone the Repository

```bash
git clone https://github.com/tammy022002/Resume_creator.git
cd Resume_creator
```

---

## 2. Backend Setup & Run

From the repository root:

```bash
cd backend
cp .env.example .env
python3.12 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify:
- Health check: `http://127.0.0.1:8000/api/v1/health` (also aliased at `/health`)
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- OpenAPI JSON: `http://127.0.0.1:8000/api/v1/openapi.json`

Run backend tests (`19` passing):

```bash
python -m pytest -v
```

*(Note: on macOS M1 with limited disk space, you can create the venv with `python3.12 -m venv --system-site-packages .venv` to reuse already-installed system packages, and run commands via `.venv/bin/python -m ...`.)*

---

## 3. Frontend Setup & Run

Open a **second terminal** from the repository root:

```bash
cd frontend
cp .env.example .env.local
npm install --no-audit --no-fund
npm run dev
```

Open `http://127.0.0.1:3000`. The sidebar status indicator and `/dashboard` badge automatically check `GET http://127.0.0.1:8000/api/v1/health`.

### Frontend Verification Commands

```bash
npm run typecheck
npm run build
```

---

## 4. Environment Variables

- **Backend:** copy [backend/.env.example](backend/.env.example) → `backend/.env`
- **Frontend:** copy [frontend/.env.example](frontend/.env.example) → `frontend/.env.local`

Never commit `.env` or `.env.local` (both are ignored by `.gitignore`).

---

## 5. Available Pages (Frontend)

| Route | Purpose |
| --- | --- |
| `/` | Landing page with live A4 preview and template showcase |
| `/dashboard` | KPIs, recent resumes, JDs, profile summary, activity, empty-state toggle |
| `/job-description` | Paste JD text or upload PDF/DOCX |
| `/resume-source` | Upload PDF/DOCX resume with extracted text preview, or launch form wizard |
| `/profile` | 8-step master profile wizard (synced with `/api/v1/profiles`) |
| `/jd-analysis` | Structured mock JD analysis with explicit disclaimer |
| `/matching` | Skill-by-skill matching (no fake ATS scores) + demo tailoring |
| `/templates` | 6 distinct A4 templates (`Classic ATS`, `Modern Minimal`, `Engineering ATS`, `Two Column Modern`, `Academic LaTeX`, `Professional LaTeX`) |
| `/editor` | Split-screen editor with live A4 preview, undo/redo, section reordering, font/spacing controls |
| `/download` | Export format selection (`NOT_IMPLEMENTED` backend status) + local `.tex` source preview/copy |

---

## 6. Team Git Workflow

```bash
# Always pull latest changes before starting work
git checkout main
git pull origin main

# Create a feature branch
git checkout -b feat/your-feature-name

# Stage, commit, and push your changes
git status
git add .
git commit -m "feat: concise description of your change"
git push -u origin feat/your-feature-name
```

Then open a Pull Request on GitHub into `main`.

---

## 7. Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System design and module boundaries
- [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) — Complete API endpoints, envelopes, and schemas
- [docs/PHASE_3_AUDIT.md](docs/PHASE_3_AUDIT.md) — Phase 3.5 architecture & quality audit
- [docs/PRE_DATABASE_READINESS.md](docs/PRE_DATABASE_READINESS.md) — Phase 3.8 readiness report & 15-table PostgreSQL schema proposal
- [synopsis.md](synopsis.md) — Phase-by-phase execution summary
