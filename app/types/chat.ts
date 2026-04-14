import { UIMessage } from "ai";

type ResearchUITools = {
  searchAgent: {
    input: { query: string };
    output: string;
  };
  summarizerAgent: {
    input: { text: string };
    output: string;
  };
  criticAgent: {
    input: { text: string };
    output: string;
  };
  synthesizeReport: {
    input: { topic: string; annotatedSummary: string };
    output: string;
  };
};

type ResearchDataParts = {
  "research-status": {
    tool: keyof ResearchUITools;
    status: "running" | "complete" | "error";
    message?: string;
  };
  "search-draft": string;
  "summarizer-draft": string;
  "critic-draft": string;
};

export type ResearchUIMessage = UIMessage<
  unknown, // METADATA  – not used yet
  ResearchDataParts,
  ResearchUITools
>;
