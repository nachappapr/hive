import { criticAgent } from "@/app/agents/critic-agent";
import { searchAgent } from "@/app/agents/search-agent";
import { summarizerAgent } from "@/app/agents/summarizer-agent";
import { synthesizeReportAgent } from "@/app/agents/synhesize-agent";
import { ResearchUIMessage } from "@/app/types/chat";
import { createUIMessageStream, createUIMessageStreamResponse } from "ai";

type ToolKey = "searchAgent" | "summarizerAgent" | "criticAgent" | "synthesizeReport";
type Status = "running" | "complete" | "error";

export async function POST(req: Request) {
  const { messages }: { messages: ResearchUIMessage[] } = await req.json();

  // Pull the raw user query from the latest message.
  const latest = messages[messages.length - 1];
  const query =
    latest?.parts.find((p) => p.type === "text")?.text ?? "";

  const stream = createUIMessageStream<ResearchUIMessage>({
    execute: async ({ writer }) => {
      const status = (tool: ToolKey, status: Status) =>
        writer.write({
          type: "data-research-status",
          data: { tool, status },
        });

      let currentStep: ToolKey = "searchAgent";

      try {
        // ── Step 1: search ──────────────────────────────────────
        currentStep = "searchAgent";
        status("searchAgent", "running");
        const search = searchAgent(query);
        const searchId = crypto.randomUUID();
        let searchDraft = "";
        for await (const chunk of search.textStream) {
          searchDraft += chunk;
          writer.write({
            type: "data-search-draft",
            data: searchDraft,
            id: searchId,
          });
        }
        const searchText = await search.text;
        status("searchAgent", "complete");

        // ── Step 2: summarize ──────────────────────────────────
        currentStep = "summarizerAgent";
        status("summarizerAgent", "running");
        const summary = summarizerAgent(searchText);
        const summaryId = crypto.randomUUID();
        let summaryDraft = "";
        for await (const chunk of summary.textStream) {
          summaryDraft += chunk;
          writer.write({
            type: "data-summarizer-draft",
            data: summaryDraft,
            id: summaryId,
          });
        }
        const summaryText = await summary.text;
        status("summarizerAgent", "complete");

        // ── Step 3: critic ─────────────────────────────────────
        currentStep = "criticAgent";
        status("criticAgent", "running");
        const critic = criticAgent(summaryText);
        const criticId = crypto.randomUUID();
        let criticDraft = "";
        for await (const chunk of critic.textStream) {
          criticDraft += chunk;
          writer.write({
            type: "data-critic-draft",
            data: criticDraft,
            id: criticId,
          });
        }
        const criticText = await critic.text;
        status("criticAgent", "complete");

        // ── Step 4: synthesize → final report streams to main bubble ──
        currentStep = "synthesizeReport";
        status("synthesizeReport", "running");
        const synth = synthesizeReportAgent(query, criticText);
        writer.merge(synth.toUIMessageStream({ sendStart: false }));
        // Wait for the synth stream to finish before flipping to complete.
        await synth.text;
        status("synthesizeReport", "complete");
      } catch (err) {
        console.error("[research route]", err);
        status(currentStep, "error");
      }
    },
  });

  return createUIMessageStreamResponse({
    stream,
  });
}
