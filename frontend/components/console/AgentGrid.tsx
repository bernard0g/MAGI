"use client";

import type { AgentOutput, AgentName } from "@/types/magi";
import AgentCard from "./AgentCard";

interface AgentGridProps {
  agents: AgentOutput[];
  loading: boolean;
}

const AGENT_ORDER: AgentName[] = ["melchior", "balthasar", "casper"];

export default function AgentGrid({ agents, loading }: AgentGridProps) {
  const byName = Object.fromEntries(agents.map((a) => [a.agent, a]));

  // Show only agents that actually responded (fast path = 1 agent)
  const visibleAgents = AGENT_ORDER.filter((name) => byName[name]);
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
