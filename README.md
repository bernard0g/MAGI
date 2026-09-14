# MAGI System

> Multi-Agent AI Intelligence — MELCHIOR · BALTHASAR · CASPER

A production-grade multi-agent AI orchestration platform inspired by the MAGI supercomputer from Neon Genesis Evangelion. Three specialized AI agents independently evaluate user input; a deterministic arbitration engine determines the final answer.

---

## Quick Start

### Option A: OpenRouter (Recommended — No GPU Required)

1. **Get a free API key** at [openrouter.ai/keys](https://openrouter.ai/keys)

2. **Configure**
```bash
cp .env.example .env
# Edit .env and paste your OpenRouter API key
```

3. **Start the backend**
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

4. **Start the frontend**
```bash
cd frontend
npm install
npm run dev
```

5. Open **http://localhost:3000**

### Option B: Ollama (Local — Requires GPU)

1. **Install [Ollama](https://ollama.com)** and pull a model:
```bash
ollama pull llama3.1:8b
```

2. **Configure**
```bash
cp .env.example .env
# Edit .env: set ROUTING_MODE=ollama
```

3. Follow steps 3-5 from Option A above.

---

## AI Providers

| Provider | Setup | Models | Cost | GPU Required |
|---|---|---|---|---|
| **OpenRouter** | API key only | 200+ (GPT, Claude, Gemini, Llama, Mistral…) | Free tier + pay-per-use | ❌ No |
| **Ollama** | Local install | Open-source (Llama, Mistral, Gemma…) | Free (your hardware) | ✅ Yes |

You can switch providers at any time in the **Settings** page or by changing `ROUTING_MODE` in your `.env` file.

---

## Architecture

```
Browser (Next.js) → FastAPI Backend → [MELCHIOR | BALTHASAR | CASPER] → OpenRouter / Ollama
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
2. **CASPER Override** — CASPER confidence ≥ 80% with factual flags → CASPER wins
3. **Majority Vote** — ≥ 2 approve → highest-scoring winner
4. **CASPER Revise** — CASPER revise ≥ 60% → annotate with flags
5. **Low Confidence** — all < 40% → uncertain fallback
6. **Default** — best overall score wins

### Smart Routing
- **Fast Path** — simple queries (greetings, factual lookups) → BALTHASAR only, instant response
- **Full Pipeline** — complex queries (analysis, comparison, ethics) → all 3 agents + arbitration

---

## Project Structure

```
MAGI/
├── backend/           # FastAPI orchestration backend
│   ├── main.py        # App entry point
│   ├── agents/        # MELCHIOR, BALTHASAR, CASPER
│   ├── providers/     # OpenRouter + Ollama adapters
│   ├── arbitration/   # Deterministic engine
│   ├── services/      # Orchestrator, router, context
│   ├── schemas/       # Pydantic models
│   ├── persistence/   # DB operations
│   └── api/routes/    # REST endpoints
│
└── frontend/          # Next.js 14 web application
    ├── app/           # Pages (/, /console, /about, /settings)
    ├── components/    # UI components
    ├── hooks/         # useMagiRun, useSettings, etc.
    ├── lib/           # API client
    └── types/         # TypeScript types
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/magi/run` | Run 3 agents + arbitration |
| `GET` | `/api/models/status` | Provider health + model info |
| `GET` | `/api/settings` | Get current settings |
| `PUT` | `/api/settings` | Update settings |
| `PUT` | `/api/settings/api-key` | Set API key (validated) |
| `DELETE` | `/api/settings/api-key` | Remove API key |
| `GET` | `/api/settings/models` | List available models |
| `GET` | `/api/conversations` | List conversations |
| `POST` | `/api/conversations` | Create conversation |
| `GET` | `/api/runs/{id}` | Get run detail |
| `GET` | `/health` | Backend health check |

---

## Configuration

Copy `.env.example` to `.env`:

```
# OpenRouter (recommended)
OPENROUTER_API_KEY=sk-or-v1-your-key-here
OPENROUTER_DEFAULT_MODEL=google/gemini-2.5-flash
ROUTING_MODE=openrouter

# Ollama (optional)
OLLAMA_BASE_URL=http://localhost:11434

# Database
DATABASE_URL=postgresql+asyncpg://magi:magi@localhost:5432/magi
```

---

## Docker

```bash
# Copy and edit your .env
cp .env.example .env

# Start everything
docker compose up -d
```

This starts PostgreSQL, the backend (FastAPI), and the frontend (Next.js).

---

## Tech Stack

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy (async), PostgreSQL, httpx
- **Frontend**: Next.js 14, React 19, TypeScript, Tailwind CSS, Framer Motion
- **AI**: OpenRouter API / Ollama (local)
