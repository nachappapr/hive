"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Search,
  FileText,
  ShieldCheck,
  FlaskConical,
  X,
} from "lucide-react";
import { ResearchUIMessage } from "../types/chat";

const STEPS = [
  {
    key: "searchAgent",
    Icon: Search,
    labels: {
      running: "Searching the web",
      complete: "Searched the web",
      error: "Search failed",
    },
    hasDraft: true,
  },
  {
    key: "summarizerAgent",
    Icon: FileText,
    labels: {
      running: "Summarizing findings",
      complete: "Summarized findings",
      error: "Summarization failed",
    },
    hasDraft: true,
  },
  {
    key: "criticAgent",
    Icon: ShieldCheck,
    labels: {
      running: "Fact-checking & critiquing",
      complete: "Fact-checked & critiqued",
      error: "Critique failed",
    },
    hasDraft: true,
  },
  {
    key: "synthesizeReport",
    Icon: FlaskConical,
    labels: {
      running: "Composing final report",
      complete: "Composed final report",
      error: "Synthesis failed",
    },
    hasDraft: false,
  },
] as const;

type StepKey = (typeof STEPS)[number]["key"];
type Status = "idle" | "running" | "complete" | "error";

export function ResearchPipeline({ message }: { message: ResearchUIMessage }) {
  const [userToggled, setUserToggled] = useState<
    Partial<Record<StepKey, boolean>>
  >({});

  const statuses: Record<StepKey, Status> = {
    searchAgent: "idle",
    summarizerAgent: "idle",
    criticAgent: "idle",
    synthesizeReport: "idle",
  };
  const drafts: Partial<Record<StepKey, string>> = {};

  for (const part of message.parts) {
    if (part.type === "data-research-status") {
      const k = part.data.tool as StepKey;
      if (k in statuses) statuses[k] = part.data.status;
    }
    if (part.type === "data-search-draft") drafts.searchAgent = part.data;
    if (part.type === "data-summarizer-draft")
      drafts.summarizerAgent = part.data;
    if (part.type === "data-critic-draft") drafts.criticAgent = part.data;
  }

  const anyActive = STEPS.some(({ key }) => statuses[key] !== "idle");
  if (!anyActive) return null;

  function isExpanded(key: StepKey) {
    if (key in userToggled) return userToggled[key]!;
    return statuses[key] === "running";
  }

  function toggle(key: StepKey) {
    setUserToggled((s) => ({ ...s, [key]: !isExpanded(key) }));
  }

  return (
    <div className="space-y-0.5">
      {STEPS.map(({ key, Icon, labels, hasDraft }) => {
        const status = statuses[key];
        if (status === "idle") return null;

        const draft = drafts[key];
        const expanded = isExpanded(key);
        const canExpand = hasDraft && !!draft;
        const label = labels[status];

        const labelColor =
          status === "running"
            ? "var(--foreground)"
            : status === "error"
              ? "var(--rose)"
              : "var(--foreground-muted)";

        const iconColor =
          status === "running"
            ? "var(--violet)"
            : status === "error"
              ? "var(--rose)"
              : "var(--foreground-subtle)";

        return (
          <div key={key}>
            <button
              onClick={() => canExpand && toggle(key)}
              disabled={!canExpand}
              className={`flex items-center gap-2.5 w-full px-2 py-1.5 -mx-2 rounded-md transition-colors text-left ${
                canExpand
                  ? "hover:!bg-surface-raised cursor-pointer"
                  : "cursor-default"
              }`}
            >
              {/* Leading indicator: spinner if running, contextual icon otherwise */}
              {status === "running" ? (
                <div className="relative w-4 h-4 flex-shrink-0">
                  <div
                    className="absolute inset-0 rounded-full border-[1.5px] border-transparent animate-spin"
                    style={{
                      borderTopColor: "var(--violet)",
                      borderRightColor: "var(--violet)",
                    }}
                  />
                </div>
              ) : status === "error" ? (
                <X
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: iconColor }}
                />
              ) : (
                <Icon
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: iconColor }}
                />
              )}

              {/* Label */}
              <span
                className="text-[13px] flex-1 leading-none"
                style={{ color: labelColor }}
              >
                {label}
                {status === "running" && (
                  <span className="inline-block ml-0.5 animate-pulse">…</span>
                )}
              </span>

              {/* Chevron */}
              {canExpand &&
                (expanded ? (
                  <ChevronDown
                    className="w-3.5 h-3.5 flex-shrink-0 transition-transform"
                    style={{ color: "var(--foreground-subtle)" }}
                  />
                ) : (
                  <ChevronRight
                    className="w-3.5 h-3.5 flex-shrink-0 transition-transform"
                    style={{ color: "var(--foreground-subtle)" }}
                  />
                ))}
            </button>

            {/* Expanded inline draft */}
            {expanded && draft && (
              <div
                className="ml-[26px] mt-1 mb-2 pl-3 border-l text-[12px] whitespace-pre-wrap leading-[1.65] max-h-80 overflow-y-auto"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--foreground-muted)",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {draft}
                {status === "running" && (
                  <span
                    className="inline-block w-[6px] h-[11px] ml-0.5 align-middle animate-pulse"
                    style={{ background: "var(--violet)" }}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
