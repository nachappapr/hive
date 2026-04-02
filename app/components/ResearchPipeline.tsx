"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ResearchUIMessage } from "../types/chat";

const STEPS = [
  {
    key: "searchAgent",
    label: "Search Knowledge Base",
    description: "Finding relevant information and sources",
  },
  {
    key: "summarizerAgent",
    label: "Summarize Findings",
    description: "Condensing key insights from sources",
  },
  {
    key: "criticAgent",
    label: "Critique & Fact-Check",
    description: "Evaluating claims and identifying gaps",
  },
  {
    key: "synthesizeReport",
    label: "Synthesize Final Report",
    description: "Compiling a comprehensive research report",
  },
] as const;

type StepKey = (typeof STEPS)[number]["key"];
type Status = "idle" | "running" | "complete" | "error";
type StepState = { status: Status; output?: string };

function StepCircle({ status }: { status: Status }) {
  if (status === "complete") {
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 !bg-violet-muted border-2 !border-violet-custom">
        <Check className="w-3.5 h-3.5 stroke-[2.5] !text-violet-custom" />
      </div>
    );
  }
  if (status === "running") {
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border-2 !border-indigo-custom">
        <div className="w-3.5 h-3.5 rounded-full border-2 animate-spin !border-indigo-border !border-t-indigo-custom" />
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold !bg-destructive/20 border-2 !border-destructive !text-destructive">
        ✕
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border-2 !border-border-strong">
      <div className="w-2.5 h-2.5 rounded-full !bg-border-strong" />
    </div>
  );
}

function ConnectorLine({ fromStatus }: { fromStatus: Status }) {
  const bgClass =
    fromStatus === "complete"
      ? "!bg-violet-border"
      : fromStatus === "running"
        ? "!bg-indigo-border"
        : "!bg-border";
  return <div className={`w-px flex-1 my-1 ${bgClass}`} />;
}

export function ResearchPipeline({ message }: { message: ResearchUIMessage }) {
  const sidebarMode = false;
  const [expanded, setExpanded] = useState<Partial<Record<StepKey, boolean>>>({});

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
    <div
      className={
        sidebarMode
          ? "flex flex-col h-full text-sm"
          : "rounded-2xl text-sm p-6 !bg-surface-elevated border !border-border"
      }
    >
      {/* Header */}
      <div
        className={
          sidebarMode
            ? "sticky top-0 z-10 px-5 pt-5 pb-4 border-b !bg-surface-elevated !border-border"
            : "mb-5"
        }
      >
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 !bg-indigo-muted">
            <Zap className="w-3 h-3 !text-indigo-custom" />
          </div>
          <h3 className="font-semibold text-[13px] leading-none !font-serif !text-foreground">
            Agent Pipeline
          </h3>
        </div>
        <p className={`${sidebarMode ? "text-[11px]" : "text-xs"} ml-7 !text-foreground-subtle`}>
          Autonomous reasoning process
        </p>
      </div>

      {/* Steps */}
      <div className={sidebarMode ? "px-5 py-4 flex-1" : ""}>
        {STEPS.map(({ key, label, description }, idx) => {
          const { status, output } = steps[key];
          const isLast = idx === STEPS.length - 1;
          const canExpand = !!output;
          const isExpanded = !!expanded[key];

          if (status === "running") {
            return (
              <div key={key} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <StepCircle status={status} />
                  {!isLast && <ConnectorLine fromStatus={status} />}
                </div>
                <div className="flex-1 pb-4">
                  <div className="rounded-xl p-4 border !border-indigo-border !bg-indigo-muted">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[13px] !text-indigo-custom">
                        {label}
                      </span>
                      <Badge className="text-[10px] h-4 px-1.5 border !bg-indigo-muted !text-indigo-custom !border-indigo-border">
                        Active
                      </Badge>
                    </div>
                    <p className="text-xs mb-3 !text-foreground-subtle">{description}</p>
                    <div className="flex items-center gap-2 text-xs mb-3 !text-foreground-muted">
                      <span className="w-2 h-2 rounded-full flex-shrink-0 !bg-indigo-custom" />
                      Working...
                    </div>
                    <div className="h-0.5 w-full rounded-full overflow-hidden !bg-border">
                      <div className="h-full rounded-full w-4/5 animate-pulse bg-[linear-gradient(to_right,var(--indigo-custom),var(--violet-custom))]" />
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          const labelClass =
            status === "complete"
              ? "!text-foreground"
              : status === "error"
                ? "!text-destructive"
                : "!text-foreground-subtle";

          const statusClass =
            status === "complete"
              ? "!text-violet-custom"
              : status === "error"
                ? "!text-destructive"
                : "!text-foreground-subtle";

          const statusLabel =
            status === "complete" ? "Done" : status === "error" ? "Error" : "Pending";

          return (
            <div key={key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <StepCircle status={status} />
                {!isLast && <ConnectorLine fromStatus={status} />}
              </div>
              <div className="flex-1 pb-4">
                <button
                  onClick={() =>
                    canExpand && setExpanded((e) => ({ ...e, [key]: !e[key] }))
                  }
                  disabled={!canExpand}
                  className={`flex items-center justify-between w-full py-0.5 ${canExpand ? "cursor-pointer" : "cursor-default"}`}
                >
                  <span className={`font-medium text-[13px] ${labelClass}`}>{label}</span>
                  <div className={`flex items-center gap-1.5 text-xs ${statusClass}`}>
                    <span>{statusLabel}</span>
                    {canExpand &&
                      (isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ))}
                  </div>
                </button>
                {isExpanded && output && (
                  <div className="mt-2 rounded-lg p-3 text-xs whitespace-pre-wrap max-h-52 overflow-y-auto !bg-surface-deep border !border-border !text-foreground-muted !font-mono">
                    {output}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
