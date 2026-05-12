# MAGI System

> Multi-Agent AI Intelligence — MELCHIOR · BALTHASAR · CASPER

A production-grade multi-agent AI orchestration platform inspired by the MAGI supercomputer from Neon Genesis Evangelion. Three specialized AI agents independently evaluate user input; a deterministic arbitration engine determines the final answer.

---

## Quick Start

### Prerequisites
- **Python 3.11+** (backend)
- **Node.js 18+** (frontend)
- **Ollama** running locally with `minimax-m2.7:cloud` pulled

### 1. Pull the model
```bash
ollama pull minimax-m2.7:cloud
```

### 2. Start the backend
```bash
cd backend
pip install -r requirements.txt
cp ../.env.example .env
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

---

## Architecture

```
Browser (Next.js) → FastAPI Backend → [MELCHIOR | BALTHASAR | CASPER] → Ollama
                                   ↑___________ Arbitration Engine ___________↑
```

### Agents

| Agent | Role | Personality |
|---|---|---|
| **MELCHIOR** | Analytical | Logical, precise, fact-oriented |
| **BALTHASAR** | Communicative | Clear, human-centered, engaging |
| **CASPER** | Adversarial | Critical, safety-focused, skeptical |

### Arbitration Rules (deterministic)
1. **Safety Gate** — CASPER reject ≥ 70% → hard block
2. **Majority Vote** — ≥ 2 approve → highest-scoring winner
3. **CASPER Revise** — CASPER revise ≥ 60% → annotate with flags
4. **Low Confidence** — all < 40% → uncertain fallback
5. **Default Merge** — MELCHIOR as primary

---

## Project Structure

```
MAGI/
├── backend/           # FastAPI orchestration backend
│   ├── main.py        # App entry point
│   ├── agents/        # MELCHIOR, BALTHASAR, CASPER
│   ├── providers/     # Ollama + OpenClaude adapters
│   ├── arbitration/   # Deterministic engine
│   ├── services/      # Orchestrator + history
│   ├── schemas/       # Pydantic models
│   └── api/routes/    # REST endpoints
│
└── frontend/          # Next.js 14 web application
    ├── app/           # Pages (/, /console, /about, /settings)
    ├── components/    # UI components
    ├── hooks/         # useMagiRun
    ├── lib/           # API client
    └── types/         # TypeScript types
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/magi/run` | Run 3 agents + arbitration |
| `GET` | `/api/models/status` | Provider health + model info |
| `GET` | `/api/history` | Recent run history |
| `POST` | `/api/settings/routing` | Update routing mode/models |
| `GET` | `/health` | Backend health check |

---

## Configuration

Copy `.env.example` to `.env` in the repo root or `backend/` directory:

```
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_MELCHIOR=minimax-m2.7:cloud
OLLAMA_MODEL_BALTHASAR=minimax-m2.7:cloud
OLLAMA_MODEL_CASPER=minimax-m2.7:cloud
CORS_ORIGINS=http://localhost:3000
```

---

## Phases

- **Phase 1 (now)** — Single Ollama model, 3 personas via prompt engineering, REST API
- **Phase 2** — Per-agent model routing, OpenClaude proxy, history persistence
- **Phase 3** — SSE streaming, OpenRouter hybrid, observability
