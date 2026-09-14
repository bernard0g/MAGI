// MAGI API client — aligned with M1 backend contracts

import type {
  MAGIRunResponse,
  RunRequest,
  RunSummary,
  RunDetail,
  ModelsStatus,
  ConversationOut,
  ConversationListResponse,
  SettingsMap,
  ModelEntry,
  MagiStreamEvent,
} from "@/types/magi";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${body}`);
  }
  // 204 No Content or empty body — caller typed as void, nothing to parse
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

// ── Magi Run (streaming) ─────────────────────────────────────────────────
// Uses fetch + ReadableStream instead of EventSource because EventSource
// can't send a POST body. Parses "data: {...}\n\n" SSE framing manually.
export async function runMagiStream(
  request: RunRequest,
  onEvent: (event: MagiStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/magi/run/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${body}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith("data:")) continue;
      const event = JSON.parse(line.slice(5).trim()) as MagiStreamEvent;
      onEvent(event);
    }
  }
}

// ── Magi Run ──────────────────────────────────────────────────────────────
export async function runMagi(request: RunRequest): Promise<MAGIRunResponse> {
  return apiFetch<MAGIRunResponse>("/api/magi/run", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

// ── Conversations ─────────────────────────────────────────────────────────
export async function listConversations(
  limit = 50,
  offset = 0
): Promise<ConversationListResponse> {
  return apiFetch<ConversationListResponse>(
    `/api/conversations?limit=${limit}&offset=${offset}`
  );
}

export async function createConversation(
  title?: string
): Promise<ConversationOut> {
  return apiFetch<ConversationOut>("/api/conversations", {
    method: "POST",
    body: JSON.stringify({ title: title ?? null }),
  });
}

export async function updateConversationTitle(
  id: string,
  title: string
): Promise<ConversationOut> {
  return apiFetch<ConversationOut>(`/api/conversations/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title }),
  });
}

export async function deleteConversation(id: string): Promise<void> {
  await apiFetch(`/api/conversations/${id}`, { method: "DELETE" });
}

export async function listConversationRuns(
  conversationId: string,
  limit = 20
): Promise<RunSummary[]> {
  return apiFetch<RunSummary[]>(
    `/api/conversations/${conversationId}/runs?limit=${limit}`
  );
}

// ── Runs ──────────────────────────────────────────────────────────────────
export async function getRunDetail(runId: string): Promise<RunDetail> {
  return apiFetch<RunDetail>(`/api/runs/${runId}`);
}

export async function listRecentRuns(limit = 50): Promise<RunSummary[]> {
  return apiFetch<RunSummary[]>(`/api/runs/recent?limit=${limit}`);
}

// ── Settings ──────────────────────────────────────────────────────────────
export async function getSettings(): Promise<SettingsMap> {
  return apiFetch<SettingsMap>("/api/settings");
}

export async function updateSettings(
  updates: Partial<SettingsMap>
): Promise<SettingsMap> {
  return apiFetch<SettingsMap>("/api/settings", {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

// ── API key management ───────────────────────────────────────────────────
export async function setApiKey(
  apiKey: string,
  provider: string = "openrouter"
): Promise<{ api_key_configured: boolean }> {
  return apiFetch<{ api_key_configured: boolean }>("/api/settings/api-key", {
    method: "PUT",
    body: JSON.stringify({ api_key: apiKey, provider }),
  });
}

export async function removeApiKey(
  provider: string = "openrouter"
): Promise<{ api_key_configured: boolean }> {
  return apiFetch<{ api_key_configured: boolean }>(
    `/api/settings/api-key?provider=${provider}`,
    { method: "DELETE" }
  );
}

// ── Available models ──────────────────────────────────────────────────────
export async function listAvailableModels(): Promise<ModelEntry[]> {
  return apiFetch<ModelEntry[]>("/api/settings/models");
}

// ── n8n webhook (action layer) ───────────────────────────────────────────
export async function setN8nWebhook(
  webhookUrl: string
): Promise<{ n8n_webhook_configured: boolean }> {
  return apiFetch<{ n8n_webhook_configured: boolean }>("/api/settings/n8n-webhook", {
    method: "PUT",
    body: JSON.stringify({ webhook_url: webhookUrl }),
  });
}

export async function removeN8nWebhook(): Promise<{ n8n_webhook_configured: boolean }> {
  return apiFetch<{ n8n_webhook_configured: boolean }>("/api/settings/n8n-webhook", {
    method: "DELETE",
  });
}

export async function executeAction(
  runId: string
): Promise<{ status: "sent" | "blocked"; detail: string }> {
  return apiFetch<{ status: "sent" | "blocked"; detail: string }>("/api/actions/execute", {
    method: "POST",
    body: JSON.stringify({ run_id: runId }),
  });
}

// ── Models status ─────────────────────────────────────────────────────────
export async function getModelsStatus(): Promise<ModelsStatus> {
  return apiFetch<ModelsStatus>("/api/models/status");
}

// ── Legacy compat ─────────────────────────────────────────────────────────
/** @deprecated Use listRecentRuns instead */
export async function getHistory() {
  return apiFetch<{ runs: unknown[] }>("/api/history");
}

/** @deprecated Use updateSettings instead */
export async function updateRouting(
  routing_mode: string,
  model_overrides?: Record<string, string>
): Promise<void> {
  await updateSettings({
    routing_mode,
    ...(model_overrides && {
      model_melchior: model_overrides.melchior,
      model_balthasar: model_overrides.balthasar,
      model_casper: model_overrides.casper,
    }),
  });
}
