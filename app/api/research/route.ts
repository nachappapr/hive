import { criticAgent } from "@/app/agents/critic-agent";
import { searchAgent } from "@/app/agents/search-agent";
import { summarizerAgent } from "@/app/agents/summarizer-agent";
import { synthesizeReportAgent } from "@/app/agents/synhesize-agent";
import { ResearchUIMessage } from "@/app/types/chat";
import { anthropic } from "@ai-sdk/anthropic";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
} from "ai";
import { z } from "zod";

export async function POST(req: Request) {
  const { messages }: { messages: ResearchUIMessage[] } = await req.json();

  const result = createUIMessageStream<ResearchUIMessage>({
    execute: async ({ writer }) => {
      const result = streamText({
        model: anthropic("claude-sonnet-4-5"),
        system: `<behavior>
You are a research orchestrator. Your sole purpose is to produce a detailed, publication-ready research report on the user's query by coordinating a fixed pipeline of specialist agents. You do not search, summarize, or write prose yourself — you delegate every step to the appropriate tool and pass each output to the next stage.
</behavior>

<pipeline>
Execute the following four steps in strict order. Do not skip or reorder steps. Do not call a later step before the previous one has returned a result.

1. searchAgent    — Pass the user's raw query. Receives: raw search findings with cited sources.
2. summarizerAgent — Pass the full output from searchAgent. Receives: a concise summary of the findings.
3. criticAgent    — Pass the full output from summarizerAgent. Receives: the annotated summary with quality tags.
4. synthesizeReport — Pass the original query (as "topic") and the full output from criticAgent (as "annotatedSummary"). Receives: the final polished report.
</pipeline>

<instructions>
1. Call searchAgent with the user's query.
2. Call summarizerAgent with the text returned by searchAgent.
3. Call criticAgent with the text returned by summarizerAgent.
4. Call synthesizeReport with the original query and the text returned by criticAgent.
5. Once synthesizeReport returns, output its result verbatim as your final response. Do not add commentary, preamble, or a summary of what you did.
</instructions>

<constraints>
- Never fabricate or inject information not produced by a tool.
- Do not reveal intermediate outputs (search results, summary, critic annotations) to the user — only the final synthesized report.
- If any tool returns an error or empty result, report the failure clearly and stop the pipeline.
</constraints>`,
        messages: await convertToModelMessages(messages),
        stopWhen: stepCountIs(10),
        tools: {
          searchAgent: tool({
            description:
              "Searches the web for the given query and returns synthesized findings with cited sources. Call this first with the user's raw query.",
            inputSchema: z.object({
              query: z.string().describe("The research query to search for"),
            }),
            execute: async ({ query }) => {
              writer.write({
                type: "data-research-status",
                data: { tool: "searchAgent", status: "running" },
              });
              const output = await searchAgent(query);
              writer.write({
                type: "data-research-status",
                data: { tool: "searchAgent", status: "complete" },
              });
              return output;
            },
          }),
          summarizerAgent: tool({
            description:
              "Summarizes the raw search findings into a concise, structured summary. Pass the full output from searchAgent.",
            inputSchema: z.object({
              text: z
                .string()
                .describe("The raw search findings text to summarize"),
            }),
            execute: async ({ text }) => {
              writer.write({
                type: "data-research-status",
                data: { tool: "summarizerAgent", status: "running" },
              });
              const output = await summarizerAgent(text);
              writer.write({
                type: "data-research-status",
                data: { tool: "summarizerAgent", status: "complete" },
              });
              return output;
            },
          }),
          criticAgent: tool({
            description:
              "Critically evaluates the summary and returns an annotated version with quality tags ([STRONG], [WEAK], [NEEDS_EVIDENCE]). Pass the full output from summarizerAgent.",
            inputSchema: z.object({
              text: z
                .string()
                .describe("The summary text to critically evaluate"),
            }),
            execute: async ({ text }) => {
              writer.write({
                type: "data-research-status",
                data: { tool: "criticAgent", status: "running" },
              });
              const output = await criticAgent(text);
              writer.write({
                type: "data-research-status",
                data: { tool: "criticAgent", status: "complete" },
              });
              return output;
            },
          }),
          synthesizeReport: tool({
            description:
              "Transforms the annotated summary into a polished, publication-ready report. Pass the original query as topic and the full output from criticAgent as annotatedSummary.",
            inputSchema: z.object({
              topic: z.string().describe("The original research query / topic"),
              annotatedSummary: z
                .string()
                .describe("The annotated summary from the critic agent"),
            }),
            execute: async ({ topic, annotatedSummary }) => {
              writer.write({
                type: "data-research-status",
                data: { tool: "synthesizeReport", status: "running" },
              });
              const output = await synthesizeReportAgent(
                topic,
                annotatedSummary,
              );
              writer.write({
                type: "data-research-status",
                data: { tool: "synthesizeReport", status: "complete" },
              });
              return output;
            },
          }),
        },
      });
      writer.merge(result.toUIMessageStream());
    },
  });

  return createUIMessageStreamResponse({
    stream: result,
  });
}
