# enterprise-policy-copilot-watsonx

Enterprise Policy Copilot is a Phase 1 portfolio project that demonstrates a complete internal policy assistant workflow: document upload, chunking, vector indexing, grounded retrieval, mock-or-watsonx chat generation, feedback capture, and a minimal React frontend.

## Phase 1 Features

- FastAPI backend with structured JSON logging and request id middleware
- SQLite persistence for documents, chunks, chat turns, and feedback
- Chroma persistent vector store for retrieval
- Mock provider fallback when watsonx credentials are not configured
- React + TypeScript + Vite + Tailwind frontend with documents and chat pages
- Sample policy documents and a seed script for quick demos

## Local Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm
- Git

### Backend Setup

```powershell
cd backend
c:/python313/python.exe -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Backend URLs:

- API: http://127.0.0.1:8000
- Swagger: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

### Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

- App: http://localhost:5173

## Environment Setup

Backend configuration lives in [backend/.env.example](backend/.env.example).

Important variables:

- `DATABASE_URL`: SQLite connection string for local persistence
- `UPLOAD_DIR`: local directory for uploaded source documents
- `CHROMA_DIR`: local directory for Chroma persistence
- `RAG_TOP_K`: number of chunks to retrieve per question
- `EVIDENCE_SCORE_THRESHOLD`: minimum evidence score before the system returns a refusal-style response

Optional watsonx variables:

- `WATSONX_URL`
- `WATSONX_API_KEY`
- `WATSONX_PROJECT_ID`
- `WATSONX_MODEL_ID`
- `WATSONX_API_VERSION`
- `WATSONX_TIMEOUT_MS`

If the watsonx values are missing, the backend automatically uses the local mock provider.

### watsonx Setup

The backend now uses the `ibm-watsonx-ai` Python SDK for the real provider path.

1. Install backend dependencies from [backend/requirements.txt](backend/requirements.txt).
2. Copy [backend/.env.example](backend/.env.example) to `backend/.env`.
3. Set these values:
	- `WATSONX_URL`
	- `WATSONX_API_KEY`
	- `WATSONX_PROJECT_ID`
	- `WATSONX_MODEL_ID`
4. Restart the backend.

Behavior:

- If the watsonx environment variables are missing, the backend keeps using the mock provider.
- If watsonx initialization or generation fails at runtime, the backend logs the failure and falls back to the mock provider so `/api/chat` keeps the same response contract.

## Seed Sample Data

The repository includes four policy-like sample files in [sample_data](sample_data):

- [sample_data/travel_policy.md](sample_data/travel_policy.md)
- [sample_data/remote_work_policy.md](sample_data/remote_work_policy.md)
- [sample_data/onboarding_checklist.txt](sample_data/onboarding_checklist.txt)
- [sample_data/vendor_access_sop.md](sample_data/vendor_access_sop.md)

To upload all sample documents into the backend:

```powershell
python scripts/seed.py
```

Optional arguments:

```powershell
python scripts/seed.py --base-url http://127.0.0.1:8000 --sample-dir sample_data
```

## Run The Demo

1. Start the backend from [backend](backend).
2. Start the frontend from [frontend](frontend).
3. Seed sample data with `python scripts/seed.py`, or upload files manually from the documents page.
4. Open http://localhost:5173/documents and confirm the document list is populated.
5. Open http://localhost:5173/chat and ask: `What is the domestic travel reimbursement limit?`
6. Review the answer, citations, risk flags, and optional retrieved chunk debug panel.

## Project Structure

```text
enterprise-policy-copilot-watsonx/
|-- backend/
|   |-- app/
|   |   |-- api/               # FastAPI routes for health, documents, chat, feedback
|   |   |-- core/              # settings and logging
|   |   |-- db/                # SQLAlchemy models and session setup
|   |   |-- schemas/           # pydantic request and response models
|   |   `-- services/          # ingestion, retrieval, RAG, and provider logic
|   |-- data/
|   |   |-- chroma/            # persistent vector store
|   |   `-- uploads/           # uploaded source files
|   `-- requirements.txt
|-- docs/
|   `-- architecture.mmd       # Mermaid diagram for Phase 1
|-- frontend/
|   |-- src/
|   |   |-- components/        # shared UI components
|   |   |-- lib/               # typed API client and shared types
|   |   `-- pages/             # documents and chat routes
|   `-- package.json
|-- sample_data/               # sample policy files for demos
`-- scripts/
	|-- seed.py                # uploads all sample documents to the backend
	|-- test_chat.py           # backend chat smoke test
	`-- test_ingestion.py      # backend ingestion smoke test
```

## Architecture

The Phase 1 architecture diagram is in [docs/architecture.mmd](docs/architecture.mmd).

High-level flow:

- Documents are uploaded through the frontend or the seed script.
- The backend saves the source file, splits text into chunks, stores metadata in SQLite, and stores vectors in Chroma.
- Chat requests retrieve top-k chunks, build a grounded prompt, and send it to the active provider.
- The provider is either watsonx or the local mock implementation.
- Chat turns and user feedback are persisted for traceability.
