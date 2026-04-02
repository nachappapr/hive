"use client";

import { useState } from "react";
import { ResearchUIMessage } from "../types/chat";

const STEPS = [
  { key: "searchAgent", label: "Search" },
  { key: "summarizerAgent", label: "Summarize" },
  { key: "criticAgent", label: "Critique" },
  { key: "synthesizeReport", label: "Synthesize" },
] as const;

type StepKey = (typeof STEPS)[number]["key"];
type Status = "idle" | "running" | "complete" | "error";

type StepState = {
  status: Status;
  output?: string;
};

export function ResearchPipeline({ message }: { message: ResearchUIMessage }) {
  const [expanded, setExpanded] = useState<Partial<Record<StepKey, boolean>>>(
    {},
  );

  const steps: Record<StepKey, StepState> = {
    searchAgent: { status: "idle" },
    summarizerAgent: { status: "idle" },
    criticAgent: { status: "idle" },
    synthesizeReport: { status: "idle" },
  };

  for (const part of message.parts) {
    if (part.type === "data-research-status") {
      const key = part.data.tool as StepKey;
      if (steps[key]) steps[key].status = part.data.status;
    }
    // tool parts are typed as `tool-${toolName}`
    for (const { key } of STEPS) {
      if (part.type === `tool-${key}` && "state" in part) {
        const p = part as { state: string; output?: unknown };
        if (p.state === "output-available" && p.output !== undefined) {
          steps[key].output =
            typeof p.output === "string"
              ? p.output
              : JSON.stringify(p.output, null, 2);
        }
      }
    }
  }

  const anyActive = STEPS.some(({ key }) => steps[key].status !== "idle");
  if (!anyActive) return null;

  return (
    <div className="my-2 border border-zinc-700 rounded-lg overflow-hidden text-sm">
      {STEPS.map(({ key, label }, idx) => {
        const { status, output } = steps[key];
        const isExpanded = expanded[key];
        const canExpand = !!output;

        const icon =
          status === "complete" ? (
            <span className="text-green-400">✓</span>
          ) : status === "running" ? (
            <span className="text-yellow-400 inline-block animate-spin">⟳</span>
          ) : status === "error" ? (
            <span className="text-red-400">✗</span>
          ) : (
            <span className="text-zinc-600">○</span>
          );

        const labelColor =
          status === "complete"
            ? "text-green-400"
            : status === "running"
              ? "text-yellow-400"
              : status === "error"
                ? "text-red-400"
                : "text-zinc-500";

        return (
          <div key={key}>
            {idx > 0 && <div className="h-px bg-zinc-800" />}
            <button
              onClick={() =>
                canExpand &&
                setExpanded((e) => ({ ...e, [key]: !e[key] }))
              }
              disabled={!canExpand}
              className={`flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors
                ${canExpand ? "hover:bg-zinc-800 cursor-pointer" : "cursor-default"}
              `}
            >
              <span className="w-4 text-center">{icon}</span>
              <span className={`flex-1 font-medium ${labelColor}`}>
                {label}
              </span>
              {status === "running" && (
                <span className="text-xs text-yellow-400/60">Running…</span>
              )}
              {canExpand && (
                <span className="text-zinc-500 text-xs">
                  {isExpanded ? "▲" : "▼"}
                </span>
              )}
            </button>

            {isExpanded && output && (
              <div className="px-4 pb-3 pt-1 bg-zinc-900/60 text-xs text-zinc-400 whitespace-pre-wrap max-h-60 overflow-y-auto border-t border-zinc-800">
                {output}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
