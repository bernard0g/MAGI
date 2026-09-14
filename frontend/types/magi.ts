// MAGI System — Complete TypeScript type definitions (M1 + M2 aligned)

// ── Core agent types ──────────────────────────────────────────────────────
export type AgentName = "melchior" | "balthasar" | "casper";
export type SuggestedAction = "approve" | "revise" | "reject";
export type DecisionMode = "majority" | "merged" | "revise" | "reject" | "fast_path";
export type Winner = AgentName | "merged";

export interface AgentOutput {
  agent: AgentName;
  answer: string;
  confidence: number;
  reasoning_summary: string;
  risk_flags: string[];
  suggested_action: SuggestedAction;
  error?: string | null;
  duration_ms: number;
  token_count?: number | null;
}

export interface AgentScore {
  correctness: number;
  clarity: number;
  safety: number;
  overall: number;
}

export interface ArbiterOutput {
  final_answer: string;
  decision_mode: DecisionMode;
  winner: Winner;
  explanation: string;
  agent_scores: Record<AgentName, AgentScore>;
}

// ── Run types ─────────────────────────────────────────────────────────────
export interface RunRequest {
  prompt: string;
  routing_mode?: string;
  conversation_id?: string | null;
}

export interface MAGIRunResponse {
  run_id: string;
  prompt: string;
  agents: AgentOutput[];
  arbiter: ArbiterOutput;
  duration_ms: number;
  execution_mode: "fast" | "full";
  total_tokens?: number | null;
  routing_mode: string;
  model_used: string;
}

// ── Streaming (SSE) events from POST /api/magi/run/stream ──────────────────
export type MagiStreamEvent =
  | { type: "execution_mode"; mode: "fast" | "full" }
  | { type: "agent_result"; agent: AgentName; data: AgentOutput }
  | { type: "result"; data: MAGIRunResponse }
  | { type: "error"; message: string };

export interface RunSummary {
  id: string;
  conversation_id: string | null;
  prompt: string;
  decision_mode: DecisionMode;
  winner: Winner;
  duration_ms: number;
  created_at: string;
}

export interface RunDetail {
  id: string;
  conversation_id: string | null;
  prompt: string;
  routing_mode: string;
  agents: AgentOutput[];
  arbiter: ArbiterOutput;
  duration_ms: number;
  execution_mode?: "fast" | "full";
  created_at: string;
}

// ── Conversation types ────────────────────────────────────────────────────
export interface ConversationOut {
  id: string;
  title: string;
  run_count: number;
  created_at: string;
  updated_at: string;
}

export interface ConversationListResponse {
  conversations: ConversationOut[];
  total: number;
}

// ── Settings types ────────────────────────────────────────────────────────
export interface SettingsMap {
  routing_mode: string;
  ollama_mode: string;
  model_melchior: string;
  model_balthasar: string;
  model_casper: string;
  // Read-only computed fields from backend
  api_key_configured: boolean;
  effective_provider: string;
  effective_ollama_host: string;
  n8n_webhook_configured: boolean;
}

export interface ModelEntry {
  id: string;
  name: string;
}

// ── Provider / status types ───────────────────────────────────────────────
export interface ProviderStatus {
  name: string;
  status: "healthy" | "unreachable" | "no_key";
  models: string[];
}

export interface ModelsStatus {
  providers: ProviderStatus[];
  routing_mode: string;
  agent_model_map: Record<AgentName, string>;
}

// ── Legacy (kept for compatibility) ──────────────────────────────────────
export interface HistoryEntry {
  run_id: string;
  prompt: string;
  decision_mode: DecisionMode;
  winner: Winner;
  duration_ms: number;
  timestamp: string;
}
