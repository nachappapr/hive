"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { ResearchPipeline } from "./components/ResearchPipeline";
import { ResearchUIMessage } from "./types/chat";

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage } = useChat<ResearchUIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/research",
    }),
  });

  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {messages.map((message) => (
        <div key={message.id} className="whitespace-pre-wrap mb-4">
          <div className="text-xs text-zinc-500 mb-1">
            {message.role === "user" ? "User" : "AI"}
          </div>

          {message.role === "assistant" && (
            <ResearchPipeline message={message} />
          )}

          {message.parts.map((part, i) => {
            if (part.type !== "text") return null;
            return (
              <div key={`${message.id}-${i}`}>{part.text}</div>
            );
          })}
        </div>
      ))}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <input
          className="fixed dark:bg-zinc-900 bottom-0 w-full max-w-md p-2 mb-8 border border-zinc-300 dark:border-zinc-800 rounded shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={(e) => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}
