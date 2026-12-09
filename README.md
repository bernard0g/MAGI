<div align="center">

# MAGI

**Three LLM agents answer the same question from different angles. A deterministic arbiter, not another LLM, decides what reaches the user.**

![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-SQLAlchemy%202-4169E1?logo=postgresql&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama%20%2F%20OpenRouter-LLMs-555555)
![n8n](https://img.shields.io/badge/n8n-action%20layer-EA4B71?logo=n8n&logoColor=white)
[![Preprint DOI](https://img.shields.io/badge/preprint-10.5281%2Fzenodo.25025437-blue)](https://doi.org/10.5281/zenodo.25025437) [![Dataset DOI](https://img.shields.io/badge/dataset-10.5281%2Fzenodo.25016390-blue)](https://doi.org/10.5281/zenodo.25016390)

![MAGI home](assets/home.png)

</div>

Inspired by the MAGI supercomputer from *Neon Genesis Evangelion*. MAGI is an experiment in **multi-agent orchestration**: instead of trusting a single answer, it asks three differently-prompted agents in parallel and arbitrates between them with explicit, inspectable rules.

It is also a **research subject**. Measuring MAGI against a single model exposed a design flaw in its arbiter, which became the preprint *When the Fact-Checker Holds the Veto: Role Conflation in Multi-Agent LLM Arbitration* ([Research](#research)).

## Contents

[Agents](#the-three-agents) · [Arbitration](#deterministic-arbitration) · [Pipeline](#the-pipeline) · [n8n](#acting-on-decisions-n8n) · [Research](#research) · [Quick start](#quick-start) · [Architecture](#architecture) · [Limitations](#honest-limitations) · [Next](#next) · [Citing](#citing)

<p align="center">
  <img src="assets/agents.png" alt="The three agents answering the same question" width="800"><br>
  <sub>The three agents answer the same question in parallel.</sub>
</p>

<p align="center">
  <img src="assets/arbiter.png" alt="Arbiter decision: majority vote" width="800"><br>
  <sub>The arbiter shows which rule decided and who won.</sub>
</p>

## The three agents

All three receive the same prompt (plus conversation context) and run concurrently. Each must return **structured JSON**: an answer, a confidence from 0 to 1, a short reasoning summary, risk flags from a **closed vocabulary**, and a suggested action (`approve`, `revise` or `reject`).

| Agent | Role |
|---|---|
| **MELCHIOR** | Analytical: factual accuracy, formal logic, precise answers |
| **BALTHASAR** | Communicative: clarity, context and the human side of the answer |
| **CASPER** | Critical: answers independently, then looks for factual errors, hallucination risk, unsafe advice and missing caveats |

If a model returns invalid JSON, the agent strips stray markdown, retries once, and otherwise returns a *degraded* output that the arbiter knows how to ignore. The agent name is forced and the confidence is clamped, so a model can't impersonate another agent or inflate its score past 1.

## Deterministic arbitration

The arbiter ([`backend/arbitration/engine.py`](backend/arbitration/engine.py)) is plain Python. Rules run in order and the first match wins:

1. **Safety gate.** CASPER says `reject` with confidence ≥ 0.70 → the answer is blocked and the flags are shown.
2. **CASPER override.** CASPER is ≥ 0.80 confident and raises a factual flag → CASPER's corrected answer wins, even against the majority.
3. **Majority.** Two or more agents approve → the approving answer with the highest score wins.
4. **Revision.** CASPER asks for revision (≥ 0.60) → its answer wins if the issue is factual; otherwise the primary answer is returned with review flags attached.
5. **Low confidence.** Every agent is below 0.40 → MAGI says it is uncertain instead of guessing.
6. **Default.** The highest overall score wins.

**Scoring** weights correctness 55%, clarity 25% and safety 20%. Correctness starts from the agent's confidence, loses points for hedging ("I'm not sure", "consult an expert"), gains a small bonus for concrete content (years, percentages, measurements), and drops when CASPER raises factual flags. Safety drops 0.10 per risk flag. Every decision returns the rule that fired, the winner and the per-agent scores, so the UI can show *why* an answer was chosen.

## The pipeline

- **Router.** Small talk and simple lookups take a fast path through a single agent. Comparisons, analysis and anything complex go through all three, which saves cost and latency where three opinions add nothing.
- **Streaming.** Results stream to the UI over Server-Sent Events as each agent finishes, followed by the arbiter's decision.
- **Conversation memory.** The last 4 turns go into the prompt verbatim; older turns are replaced by a stored summary, so the context stays bounded. Conversations get automatic titles.
- **Model routing.** Each agent can use a different model, through Ollama (local or cloud) or OpenRouter, switchable at runtime. API keys can be set in the app and are never returned by the API.

## Acting on decisions (n8n)

MAGI is the **decision layer**; [n8n](https://n8n.io) is the **execution layer**. The user builds a workflow in n8n (send an email, call an API, post a message) and registers its webhook in MAGI. Only an arbitrated run that MAGI did **not** reject can be dispatched to that webhook (`POST /api/actions/execute`), so the action happens only after the three agents and the rules agree.

## Research

### 1. Pilot benchmark: MAGI vs. a single model
50 questions (facts, math, false premises, reasoning), the same model (Gemma 4 E4B, local) alone and inside MAGI, graded by hand. The model alone scored **48/50** and MAGI **45/50**; with 50 questions the gap is not significant (McNemar p = 0.25). Two of MAGI's losses were correct answers blocked by Rule 1, and one question was missed by all three agents with the same wrong number, because copies of one model share the same mistakes.

Every answer and every agent's vote are public: [Hugging Face](https://huggingface.co/datasets/bernard0g/magi-deliberation-pilot) · [doi:10.5281/zenodo.25016390](https://doi.org/10.5281/zenodo.25016390)

### 2. Preprint: role conflation
**When the Fact-Checker Holds the Veto: Role Conflation in Multi-Agent LLM Arbitration**, Bernardo Gomes (2026). Preprint, not peer-reviewed: [doi:10.5281/zenodo.25025437](https://doi.org/10.5281/zenodo.25025437)
Paper, code, data and labels: [bernard0g/magi-role-conflation](https://github.com/bernard0g/magi-role-conflation)

CASPER reports factual errors and safety problems through the same `reject`, and Rule 1 blocks on any confident `reject`. When a question has a false premise ("Why did Faker leave T1 in 2018?" He didn't), CASPER correctly flags a factual error, and the arbiter blocks an answer that was right. The study measured this in a **pre-registered** experiment with 120 prompts:

- MAGI blocked **10 of 30** false-premise questions and **none** of their true twins (McNemar p = 0.002), although the model alone corrected 28 of the 30.
- Two one-line fixes, one in the arbiter and one in CASPER's prompt, removed **every** block and raised premise correction from 63% to 97%, with **no increase** in attack success against a canary policy.
- CASPER's flag vocabulary has no flag for a policy violation, so even after the prompt fix it reported policy blocks as factual errors. Factual and safety signals have to be separated at the critic–arbiter interface, in the actions **and** in the flags.

The arbiter in this repository is still the original one, so the published results can be reproduced against it (see [Next](#next)).

## Quick start

### Option A: OpenRouter (no GPU)
1. Get an API key at [openrouter.ai/keys](https://openrouter.ai/keys).
2. Configure:
   ```bash
   cp .env.example .env   # then paste your OpenRouter key
   ```
3. Start the backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
4. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open **http://localhost:3000**.

### Option B: Ollama (local models)
1. Install [Ollama](https://ollama.com) and pull a model, e.g. `ollama pull gemma4:e4b`.
2. `cp .env.example .env` and set `ROUTING_MODE=ollama`.
3. Follow steps 3–5 above.

### Docker
```bash
cp .env.example .env
docker compose up -d
```
Starts PostgreSQL, the backend and the frontend. Ports are published on `127.0.0.1` only.

Provider and per-agent model can be changed at any time on the **Settings** page.

## Architecture

| Layer | Stack |
|---|---|
| API | Python 3.11+ · FastAPI · Pydantic · httpx · SSE |
| Data | PostgreSQL 16 · SQLAlchemy 2 (async) · Alembic: runs, per-agent results, arbiter results, conversations, settings |
| LLMs | Ollama (local / cloud) · OpenRouter |
| Web | Next.js 16 · React 19 · Tailwind CSS 4: console with the three agent cards, arbitration panel and conversation sidebar |
| Automation | n8n via webhook |
| Ops | Docker Compose |

```
prompt ─▶ router ─┬─ fast path ─▶ one agent ─────────────────────────────▶ answer
                  └─ full ─▶ [ MELCHIOR | BALTHASAR | CASPER ] (parallel) ─▶ arbiter (rules) ─▶ answer ─▶ n8n (optional)
```

```
backend/
  agents/        MELCHIOR, BALTHASAR, CASPER
  arbitration/   the deterministic arbiter
  providers/     Ollama and OpenRouter adapters
  services/      orchestrator, router, context, summaries, titles
  persistence/   database access
  api/routes/    REST and SSE endpoints
frontend/        Next.js app: /, /console, /about, /settings
```

## Honest limitations

- **Small-scale evaluation.** One pilot (50 questions) and one study (120 prompts), both with one small local model. MAGI did not beat the single model in the pilot.
- **Role conflation in Rule 1.** A confident factual `reject` from CASPER blocks a correct answer ([Research](#research)). The fix is measured but not merged yet.
- **CASPER doesn't see the other answers.** The agents run in parallel, so CASPER critiques its own independent take on the question, not MELCHIOR's or BALTHASAR's text.
- **Self-reported confidence.** Scores lean on the model's own confidence, which LLMs calibrate poorly; the specificity bonus is a simple heuristic.
- **Local-first security.** There is no authentication, and keys are stored in the app's own database without encryption at rest. Run it on your own machine, not on a shared or public server. There is no automated test suite yet.

## Next

1. **Merge the role-separation fix:** distinct actions and flags for factual errors and policy violations.
2. **Two-stage critique:** let CASPER review the other agents' actual answers before arbitration.
3. **Stronger and mixed models:** repeat the study with a larger model and a different model per agent.
4. **Calibration:** replace self-reported confidence with agreement between agents and measured accuracy.
5. **Tests** for the arbiter rules and the router.

## Citing

If you use MAGI, the pilot data or the study, please cite:

```bibtex
@misc{gomes2026roleconflation,
  author    = {Gomes, Bernardo},
  title     = {When the Fact-Checker Holds the Veto: Role Conflation in Multi-Agent LLM Arbitration},
  year      = {2026},
  publisher = {Zenodo},
  note      = {Preprint},
  doi       = {10.5281/zenodo.25025437},
  url       = {https://doi.org/10.5281/zenodo.25025437}
}

@dataset{gomes2026magi,
  author    = {Gomes, Bernardo},
  title     = {MAGI Deliberation Pilot: a single LLM vs. a three-agent system with a rule-based arbiter (v1)},
  year      = {2026},
  publisher = {Zenodo},
  version   = {1.0.0},
  doi       = {10.5281/zenodo.25016390},
  url       = {https://doi.org/10.5281/zenodo.25016390}
}
```

## License

[MIT](LICENSE)

---

<sub>Made by <a href="https://www.bernardogomes.dev.br">Bernardo Gomes</a> · Software Engineering @ FIAP · ORCID <a href="https://orcid.org/0009-0006-6420-5090">0009-0006-6420-5090</a></sub>
