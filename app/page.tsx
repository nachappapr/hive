"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowUp, MessageSquare, PanelLeft, Plus, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { ResearchPipeline } from "./components/ResearchPipeline";
import { ResearchUIMessage } from "./types/chat";

const MOCK_CHATS = [
  {
    group: "Today",
    items: [
      { id: "1", title: "Best stocks in current market" },
      { id: "2", title: "Quantum computing breakthroughs" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { id: "3", title: "Climate change policy analysis" },
      { id: "4", title: "AI regulation landscape 2025" },
    ],
  },
  {
    group: "This week",
    items: [
      { id: "5", title: "Renewable energy investment" },
      { id: "6", title: "Global supply chain disruptions" },
    ],
  },
];

export default function Chat() {
  const [input, setInput] = useState("");
  const [chatSidebarOpen, setChatSidebarOpen] = useState(true);
  const [inputFocused, setInputFocused] = useState(false);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage } = useChat<ResearchUIMessage>({
    transport: new DefaultChatTransport({ api: "/api/research" }),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleTextareaInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!input.trim()) return;
      sendMessage({ text: input });
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }
  }

  return (
    <div className="flex flex-col h-dvh !bg-background">

      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex-shrink-0 border-b px-4 py-3 !bg-surface-raised !border-border">
        <div className="flex items-center gap-3">

          {/* Left sidebar toggle */}
          <button
            onClick={() => setChatSidebarOpen((o) => !o)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              chatSidebarOpen
                ? "!bg-surface-elevated !text-foreground-muted"
                : "!bg-transparent !text-foreground-subtle"
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative w-7 h-7 rounded-lg flex items-center justify-center !bg-amber-muted border !border-amber-border">
              <div className="absolute inset-0 rounded-lg bg-amber-radial-glow" />
              <Zap className="w-3.5 h-3.5 relative z-10 !text-amber-custom !fill-amber-muted" />
            </div>
            <div>
              <h1 className="font-semibold text-[14px] leading-none tracking-tight !font-serif !text-foreground">
                Hive
              </h1>
              <p className="text-[10px] leading-none mt-0.5 !text-foreground-subtle">
                Research Agent
              </p>
            </div>
          </div>

          {/* Right controls */}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[11px] px-2.5 py-1.5 rounded-full !bg-surface-elevated border !border-border !text-foreground-subtle">
              AI-powered
            </span>
          </div>

        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left sidebar: Chat history ─────────────────────── */}
        <nav
          className={`flex-shrink-0 border-r flex flex-col overflow-hidden !border-border !bg-surface-elevated sidebar-transition ${
            chatSidebarOpen
              ? "!w-[260px] !opacity-100 sidebar-transition-open"
              : "!w-0 !opacity-0"
          }`}
        >
          {/* New chat button */}
          <div className="flex-shrink-0 px-3 pt-4 pb-3 border-b !border-border">
            <button
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors !bg-surface-raised border !border-border-strong !text-foreground-muted hover:!text-foreground"
            >
              <Plus className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="text-[13px]">New chat</span>
            </button>
          </div>

          {/* Chat list */}
          <div className="flex-1 overflow-y-auto py-2">
            {MOCK_CHATS.map(({ group, items }) => (
              <div key={group} className="mb-3">
                <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-widest !text-foreground-subtle">
                  {group}
                </p>
                {items.map(({ id, title }) => {
                  const isActive = activeChat === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setActiveChat(id)}
                      className={`flex items-center gap-2.5 px-3 py-2 mx-1 rounded-xl text-left transition-colors !w-[calc(100%-8px)] border ${
                        isActive
                          ? "!bg-surface-raised !border-border-strong"
                          : "!bg-transparent !border-transparent"
                      }`}
                    >
                      <MessageSquare
                        className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "!text-amber-custom" : "!text-foreground-subtle"}`}
                      />
                      <span className={`text-[12px] truncate ${isActive ? "!text-foreground" : "!text-foreground-muted"}`}>
                        {title}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </nav>

        {/* ── Main chat area ──────────────────────────────────── */}
        <main className="flex flex-col flex-1 min-w-0 overflow-hidden">

          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

              {/* Empty state */}
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 text-center select-none animate-message-in">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 relative !bg-amber-muted border !border-amber-border">
                    <div className="absolute inset-0 rounded-2xl bg-amber-radial-glow" />
                    <Zap className="w-6 h-6 relative z-10 !text-amber-custom !fill-amber-muted" />
                  </div>
                  <h2 className="text-xl font-medium mb-2 italic !font-serif !text-foreground">
                    What would you like to research?
                  </h2>
                  <p className="text-sm max-w-xs leading-relaxed !text-foreground-subtle">
                    Ask anything — the agent searches, summarizes, fact-checks, and synthesizes a report.
                  </p>
                </div>
              )}

              {/* Messages */}
              {messages.map((message) => (
                <div key={message.id} className="animate-message-in">
                  {message.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="max-w-sm rounded-2xl px-4 py-2.5 text-sm leading-relaxed bg-user-message border !border-border-strong !text-foreground">
                        {message.parts
                          .filter((p) => p.type === "text")
                          .map((p, i) => (
                            <span key={i}>{(p as { type: "text"; text: string }).text}</span>
                          ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <ResearchPipeline message={message} />
                      {message.parts
                        .filter((p) => p.type === "text")
                        .map((p, i) => {
                          const text = (p as { type: "text"; text: string }).text;
                          if (!text.trim()) return null;
                          return (
                            <div
                              key={i}
                              className="rounded-2xl px-5 py-4 text-sm leading-relaxed !bg-surface-elevated border !border-border !font-serif"
                            >
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  p: ({ children }) => (
                                    <p className="mb-3 last:mb-0 !text-foreground">{children}</p>
                                  ),
                                  h1: ({ children }) => (
                                    <h1 className="text-xl font-semibold mb-3 mt-4 !text-foreground">{children}</h1>
                                  ),
                                  h2: ({ children }) => (
                                    <h2 className="text-lg font-semibold mb-2 mt-4 !text-foreground">{children}</h2>
                                  ),
                                  h3: ({ children }) => (
                                    <h3 className="font-semibold mb-2 mt-3 !text-foreground">{children}</h3>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="list-disc list-inside space-y-1 mb-3 pl-1 !text-foreground">{children}</ul>
                                  ),
                                  ol: ({ children }) => (
                                    <ol className="list-decimal list-inside space-y-1 mb-3 pl-1 !text-foreground">{children}</ol>
                                  ),
                                  li: ({ children }) => (
                                    <li className="leading-relaxed">{children}</li>
                                  ),
                                  strong: ({ children }) => (
                                    <strong className="font-semibold !text-foreground">{children}</strong>
                                  ),
                                  em: ({ children }) => (
                                    <em className="italic !text-foreground-muted">{children}</em>
                                  ),
                                  blockquote: ({ children }) => (
                                    <blockquote className="border-l-2 pl-4 italic my-3 !border-amber-border !text-foreground-muted">
                                      {children}
                                    </blockquote>
                                  ),
                                  code: ({ children, className }) => {
                                    const isBlock = className?.includes("language-");
                                    return isBlock ? (
                                      <code className="block rounded-lg px-4 py-3 text-xs overflow-x-auto my-3 whitespace-pre !bg-surface-deep border !border-border !text-foreground-muted !font-mono">
                                        {children}
                                      </code>
                                    ) : (
                                      <code className="rounded px-1.5 py-0.5 text-xs !bg-surface-raised !text-amber-custom !font-mono">
                                        {children}
                                      </code>
                                    );
                                  },
                                  pre: ({ children }) => <>{children}</>,
                                  hr: () => (
                                    <hr className="my-4 !border-border" />
                                  ),
                                  a: ({ href, children }) => (
                                    <a
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline underline-offset-2 !text-amber-custom"
                                    >
                                      {children}
                                    </a>
                                  ),
                                }}
                              >
                                {text}
                              </ReactMarkdown>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              ))}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* ── Input bar ──────────────────────────────────────── */}
          <div className="flex-shrink-0 px-6 pb-6 pt-3">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div
                  className={`relative gradient-border rounded-2xl !bg-surface-raised ${inputFocused ? "gradient-border-focused" : ""}`}
                >
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleTextareaInput}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    placeholder="Ask a research question…"
                    rows={1}
                    className="w-full resize-none bg-transparent px-4 py-3 pr-14 text-sm leading-relaxed outline-none placeholder:opacity-40 !text-foreground !caret-amber-custom !min-h-[44px] !max-h-[140px]"
                  />
                  <Button
                    type="submit"
                    disabled={!input.trim()}
                    size="icon"
                    className={`absolute right-2.5 bottom-2 h-8 w-8 rounded-xl transition-all border-0 ${
                      input.trim()
                        ? "!bg-amber-custom !text-background"
                        : "!bg-surface-elevated !text-foreground-subtle"
                    }`}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                </div>
              </form>
              <p className="text-center text-[11px] mt-2 !text-foreground-subtle">
                Hive may make mistakes — verify important information.
              </p>
            </div>
          </div>

        </main>

      </div>
    </div>
  );
}
