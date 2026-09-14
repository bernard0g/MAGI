"use client";

import type { AgentOutput, AgentName } from "@/types/magi";
import AgentCard from "./AgentCard";

interface AgentGridProps {
  agents: AgentOutput[];
  loading: boolean;
  // While a run is streaming in, which agents to reserve slots for before
  // their result has arrived (e.g. ["balthasar"] for fast path, all 3 for
  // full path). Ignored once the run is done — then only agents that
  // actually returned a result are shown (fast path = 1 agent).
  expectedAgents?: AgentName[];
}

const AGENT_ORDER: AgentName[] = ["melchior", "balthasar", "casper"];

export default function AgentGrid({ agents, loading, expectedAgents }: AgentGridProps) {
  const byName = Object.fromEntries(agents.map((a) => [a.agent, a]));

  const visibleAgents = loading && expectedAgents?.length
    ? expectedAgents
    : AGENT_ORDER.filter((name) => byName[name]);
  const cols =
    visibleAgents.length === 1
      ? "grid-cols-1 max-w-md"
      : "grid-cols-1 lg:grid-cols-3";

  return (
    <div className={`grid ${cols} gap-4`}>
      {visibleAgents.map((name) => (
        <AgentCard
          key={name}
          agent={name}
          output={byName[name] ?? null}
          loading={loading}
        />
      ))}
    </div>
  );
}
