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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {AGENT_ORDER.map((name) => (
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
