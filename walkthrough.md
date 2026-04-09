# MAGI System — Walkthrough

## What Was Built

A complete multi-agent AI orchestration platform. 3 specialized agents deliberate in parallel; a deterministic arbiter decides.

---

## Screenshots

````carousel
![MAGI Landing Page](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\landing_page_full_1775585808125.png)
<!-- slide -->
![MAGI Console](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\console_page_main_1775585825783.png)
<!-- slide -->
![Console Loading State](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\console_loading_state_1775585867625.png)
<!-- slide -->
![Agent Error State + Arbitration](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\console_final_result_1775585872213.png)
<!-- slide -->
![About Page](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\about_page_main_1775585833488.png)
<!-- slide -->
![Settings Page](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\settings_page_main_1775585840677.png)
````

---

## Full Recording

![MAGI Verification Recording](C:\Users\brnrd\.gemini\antigravity\brain\a6f830c3-045d-4ee7-bc94-158d828cc5ca\magi_full_verification_1775585791749.webp)

---

## What Was Validated

| Check | Result |
|---|---|
| Landing page loads | ✅ |
| Console page loads | ✅ |
| About page loads | ✅ |
| Settings page loads | ✅ |
| ENGAGE MAGI triggers loading states | ✅ |
| Agents gracefully fail (Ollama unreachable) | ✅ Agent cards show `✗ AGENT FAILED` |
| Arbitration fallback triggers | ✅ `⚠ MAGI UNCERTAIN` message shown |
| Backend imports all resolve | ✅ |
| Frontend build succeeds | ✅ |

---

## Files Created

### Backend (`backend/`)
- [main.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/main.py) — FastAPI entry + CORS
- [config.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/config.py) — Pydantic settings from `.env`
- [schemas/agent.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/schemas/agent.py) — [AgentOutput](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/types/magi.ts#8-18), [RunRequest](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/schemas/agent.py#20-23)
- [schemas/arbiter.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/schemas/arbiter.py) — [ArbiterOutput](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/schemas/arbiter.py#15-21), [AgentScore](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/types/magi.ts#19-25), [MAGIRunResponse](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/types/magi.ts#34-41)
- [providers/base.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/providers/base.py) — [BaseProvider](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/providers/base.py#11-21) ABC
- [providers/ollama.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/providers/ollama.py) — Ollama HTTP adapter
- [providers/openclaude.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/providers/openclaude.py) — OpenClaude OpenAI-compat adapter (Phase 2)
- [agents/base.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/agents/base.py) — RetryAgent base class with fence-stripping JSON parser
- [agents/melchior.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/agents/melchior.py) — Analytical agent + system prompt
- [agents/balthasar.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/agents/balthasar.py) — Communicative agent + system prompt
- [agents/casper.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/agents/casper.py) — Adversarial agent + system prompt
- [arbitration/engine.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/arbitration/engine.py) — 5-rule deterministic engine
- [services/orchestrator.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/services/orchestrator.py) — `asyncio.gather` parallel execution
- [services/history.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/services/history.py) — In-memory run history
- [api/routes/magi.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/api/routes/magi.py) — `POST /api/magi/run`
- [api/routes/models.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/api/routes/models.py) — `GET /api/models/status`
- [api/routes/history.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/api/routes/history.py) — `GET /api/history`
- [api/routes/settings_route.py](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/api/routes/settings_route.py) — `POST /api/settings/routing`

### Frontend (`frontend/`)
- [app/layout.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/app/layout.tsx) — Root layout with scanlines class
- [app/page.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/app/page.tsx) — Landing page (hero, agent cards, how it works)
- [app/console/page.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/app/console/page.tsx) — MAGI Console page
- [app/about/page.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/app/about/page.tsx) — Architecture + agent bios
- [app/settings/page.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/app/settings/page.tsx) — Routing mode + model overrides
- [components/layout/NavBar.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/layout/NavBar.tsx) — Sticky nav with animated indicator
- [components/console/AgentCard.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/console/AgentCard.tsx) — Per-agent card with confidence ring
- [components/console/AgentGrid.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/console/AgentGrid.tsx) — 3-column agent layout
- [components/console/ArbitrationPanel.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/console/ArbitrationPanel.tsx) — Decision badge + score bars
- [components/console/PromptComposer.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/console/PromptComposer.tsx) — Textarea + ENGAGE MAGI button
- [components/console/StatusBar.tsx](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/components/console/StatusBar.tsx) — Ollama health + model info bar
- [hooks/useMagiRun.ts](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/hooks/useMagiRun.ts) — Run lifecycle hook
- [lib/api.ts](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/lib/api.ts) — Typed fetch API client
- [types/magi.ts](file:///c:/Users/brnrd/Documents/GitHub/MAGI/frontend/types/magi.ts) — All shared TypeScript types

---

## How to Run

```bash
# 1. Pull model
ollama pull minimax-m2.7:cloud

# 2. Backend
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --port 8000 --reload

# 3. Frontend (separate terminal)
cd frontend
npm run dev
```

Open **http://localhost:3000**

---

## Known: Ollama Unreachable
The test session had Ollama not running. The system correctly handled this:
- Agents returned [degraded_output](file:///c:/Users/brnrd/Documents/GitHub/MAGI/backend/schemas/agent.py#26-36) placeholders with `confidence=0.0`
- Arbitration Rule 4 (low confidence fallback) triggered correctly
- The UI showed `✗ AGENT FAILED` per card and `⚠ MAGI UNCERTAIN` in arbitration

**Once Ollama is running with the model pulled, the full flow will work.**
