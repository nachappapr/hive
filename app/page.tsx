"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  ArrowUp,
  MessageSquare,
  PanelLeft,
  Plus,
  Zap,
  Hexagon,
  Sparkles,
} from "lucide-react";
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
      <header
        className="flex-shrink-0 border-b !border-border px-4 py-0 !bg-surface-elevated"
        style={{ minHeight: "52px" }}
      >
        <div className="flex items-center gap-3 h-[52px]">

          {/* Sidebar toggle */}
          <button
            onClick={() => setChatSidebarOpen((o) => !o)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              chatSidebarOpen
                ? "!bg-surface-raised !text-foreground-muted"
                : "!bg-transparent !text-foreground-subtle hover:!bg-surface-raised hover:!text-foreground-muted"
            }`}
          >
            <PanelLeft className="w-[15px] h-[15px]" />
          </button>

          {/* Logo mark */}
          <div className="flex items-center gap-2.5">
            <div className="relative w-8 h-8 rounded-xl flex items-center justify-center !bg-gold-muted border !border-gold-border shadow-gold-glow">
              <div className="absolute inset-0 rounded-xl bg-gold-radial-glow" />
              <Zap
                className="w-[15px] h-[15px] relative z-10 !text-gold"
                style={{ fill: "var(--gold-muted)" }}
              />
            </div>
            <div>
              <span className="font-semibold text-[14px] leading-none tracking-[-0.02em] !font-serif !text-foreground">
                Hive
              </span>
              <div className="flex items-center gap-1 mt-[3px]">
                <span className="w-1 h-1 rounded-full !bg-emerald animate-pulse-dot" />
                <span className="text-[10px] leading-none !text-foreground-subtle">
                  Research Agent
                </span>
              </div>
            </div>
          </div>

          {/* Right controls */}
          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border !border-border !bg-surface-raised">
              <Sparkles className="w-3 h-3 !text-gold" />
              <span className="text-[11px] !text-foreground-muted font-medium">
                AI-powered
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Sidebar ────────────────────────────────────────── */}
        <nav
          className={`flex-shrink-0 border-r flex flex-col overflow-hidden !border-border !bg-surface-elevated sidebar-transition ${
            chatSidebarOpen
              ? "!w-[260px] !opacity-100 sidebar-transition-open"
              : "!w-0 !opacity-0"
          }`}
        >
          {/* New chat */}
          <div className="flex-shrink-0 px-3 pt-4 pb-3">
            <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all !bg-gold-muted border !border-gold-border !text-gold hover:!bg-gold-muted hover:brightness-110 group">
              <Plus className="w-3.5 h-3.5 flex-shrink-0 group-hover:rotate-90 transition-transform duration-200" />
              <span className="text-[13px] font-medium">New research</span>
            </button>
          </div>

          {/* Divider */}
          <div className="mx-3 border-b !border-border mb-2" />

          {/* Chat list */}
          <div className="flex-1 overflow-y-auto py-1">
            {MOCK_CHATS.map(({ group, items }) => (
              <div key={group} className="mb-4">
                <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] !text-foreground-subtle mb-1">
                  {group}
                </p>
                {items.map(({ id, title }) => {
                  const isActive = activeChat === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setActiveChat(id)}
                      className={`relative flex items-center gap-2.5 px-3 py-2 mx-1.5 rounded-xl text-left transition-all !w-[calc(100%-12px)] ${
                        isActive
                          ? "!bg-surface-raised"
                          : "!bg-transparent hover:!bg-surface-raised/60"
                      }`}
                    >
                      {/* Active left border accent */}
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full !bg-gold" />
                      )}
                      <MessageSquare
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          isActive ? "!text-gold" : "!text-foreground-subtle"
                        }`}
                      />
                      <span
                        className={`text-[12px] truncate leading-relaxed ${
                          isActive ? "!text-foreground font-medium" : "!text-foreground-muted"
                        }`}
                      >
                        {title}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Sidebar footer */}
          <div className="flex-shrink-0 px-3 py-3 border-t !border-border">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
              <div className="w-6 h-6 rounded-lg flex items-center justify-center !bg-violet-muted border !border-violet-border">
                <Hexagon className="w-3 h-3 !text-violet-custom" />
              </div>
              <span className="text-[11px] !text-foreground-subtle">
                Hive v2.0
              </span>
            </div>
          </div>
        </nav>

        {/* ── Main chat area ──────────────────────────────────── */}
        <main className="flex flex-col flex-1 min-w-0 overflow-hidden hex-grid-bg">

          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

              {/* Empty state */}
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center select-none animate-message-in">
                  {/* Animated logo */}
                  <div className="relative mb-8 animate-float">
                    {/* Outer ring */}
                    <div className="absolute inset-0 -m-4 rounded-full border !border-gold-border opacity-30 animate-spin-slow" />
                    {/* Inner glow */}
                    <div
                      className="absolute inset-0 rounded-3xl"
                      style={{
                        background:
                          "radial-gradient(circle at center, oklch(0.81 0.172 58 / 18%) 0%, transparent 70%)",
                      }}
                    />
                    <div className="w-20 h-20 rounded-3xl flex items-center justify-center relative !bg-gold-muted border !border-gold-border shadow-gold-glow">
                      <Zap
                        className="w-9 h-9 relative z-10 !text-gold"
                        style={{ fill: "var(--gold-muted)" }}
                      />
                    </div>
                  </div>

                  <h2 className="text-2xl font-medium mb-3 italic !font-serif !text-foreground tracking-tight">
                    What would you like to research?
                  </h2>
                  <p className="text-sm max-w-sm leading-relaxed !text-foreground-muted mb-8">
                    Ask anything. The agent searches, summarizes, fact-checks,
                    and synthesizes a comprehensive report.
                  </p>

                  {/* Suggestion chips */}
                  <div className="flex flex-wrap gap-2 justify-center max-w-sm">
                    {[
                      "AI regulation trends",
                      "Quantum computing 2025",
                      "Clean energy investments",
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setInput(suggestion)}
                        className="px-3.5 py-2 rounded-xl text-[12px] border transition-all !border-border !text-foreground-muted !bg-surface-elevated hover:!border-gold-border hover:!text-gold hover:!bg-gold-muted"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              {messages.map((message) => (
                <div key={message.id} className="animate-message-in">
                  {message.role === "user" ? (
                    /* User bubble */
                    <div className="flex justify-end">
                      <div className="max-w-sm rounded-2xl px-4 py-3 text-sm leading-relaxed bg-user-message border !border-border-strong !text-foreground">
                        {message.parts
                          .filter((p) => p.type === "text")
                          .map((p, i) => (
                            <span key={i}>
                              {(p as { type: "text"; text: string }).text}
                            </span>
                          ))}
                      </div>
                    </div>
                  ) : (
                    /* AI response */
                    <div className="space-y-4">
                      <ResearchPipeline message={message} />
                      {message.parts
                        .filter((p) => p.type === "text")
                        .map((p, i) => {
                          const text = (p as { type: "text"; text: string }).text;
                          if (!text.trim()) return null;
                          return (
                            <div
                              key={i}
                              className="text-sm leading-relaxed !font-serif !text-foreground"
                            >
                              <ReactMarkdown
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    p: ({ children }) => (
                                      <p className="mb-3 last:mb-0 !text-foreground leading-[1.75]">
                                        {children}
                                      </p>
                                    ),
                                    h1: ({ children }) => (
                                      <h1 className="text-xl font-semibold mb-3 mt-5 first:mt-0 !text-foreground tracking-tight">
                                        {children}
                                      </h1>
                                    ),
                                    h2: ({ children }) => (
                                      <h2 className="text-base font-semibold mb-2 mt-5 first:mt-0 !text-foreground">
                                        {children}
                                      </h2>
                                    ),
                                    h3: ({ children }) => (
                                      <h3 className="text-sm font-semibold mb-2 mt-4 first:mt-0 !text-foreground">
                                        {children}
                                      </h3>
                                    ),
                                    ul: ({ children }) => (
                                      <ul className="space-y-1.5 mb-3 pl-4 !text-foreground">
                                        {children}
                                      </ul>
                                    ),
                                    ol: ({ children }) => (
                                      <ol className="list-decimal space-y-1.5 mb-3 pl-4 !text-foreground">
                                        {children}
                                      </ol>
                                    ),
                                    li: ({ children }) => (
                                      <li className="leading-relaxed relative before:content-['–'] before:absolute before:-left-3 before:!text-foreground-subtle">
                                        {children}
                                      </li>
                                    ),
                                    strong: ({ children }) => (
                                      <strong className="font-semibold !text-foreground">
                                        {children}
                                      </strong>
                                    ),
                                    em: ({ children }) => (
                                      <em className="italic !text-foreground-muted">
                                        {children}
                                      </em>
                                    ),
                                    blockquote: ({ children }) => (
                                      <blockquote className="border-l-2 pl-4 italic my-4 !border-gold-border !text-foreground-muted rounded-r-md !bg-gold-muted py-2 pr-3">
                                        {children}
                                      </blockquote>
                                    ),
                                    code: ({ children, className }) => {
                                      const isBlock = className?.includes("language-");
                                      return isBlock ? (
                                        <code className="block rounded-xl px-4 py-3 text-xs overflow-x-auto my-3 whitespace-pre !bg-surface-deep border !border-border !text-foreground-muted !font-mono leading-[1.6]">
                                          {children}
                                        </code>
                                      ) : (
                                        <code className="rounded-md px-1.5 py-0.5 text-xs !bg-surface-raised !text-gold !font-mono">
                                          {children}
                                        </code>
                                      );
                                    },
                                    pre: ({ children }) => <>{children}</>,
                                    hr: () => <hr className="my-4 !border-border" />,
                                    a: ({ href, children }) => (
                                      <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline underline-offset-2 decoration-dotted !text-gold hover:decoration-solid transition-all"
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
          <div className="flex-shrink-0 px-6 pb-5 pt-3">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div
                  className={`relative gradient-border rounded-2xl !bg-surface-raised transition-all ${
                    inputFocused ? "gradient-border-focused" : ""
                  }`}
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
                    className="w-full resize-none bg-transparent px-4 py-3.5 pr-14 text-sm leading-relaxed outline-none !text-foreground !caret-gold !min-h-[48px] !max-h-[140px]"
                    style={{ color: "var(--foreground)" }}
                  />
                  <style>{`textarea::placeholder { color: var(--foreground-subtle); opacity: 0.7; }`}</style>

                  <Button
                    type="submit"
                    disabled={!input.trim()}
                    size="icon"
                    className={`absolute right-2.5 bottom-2.5 h-8 w-8 rounded-xl transition-all border-0 ${
                      input.trim()
                        ? "!bg-gold !text-background hover:brightness-110"
                        : "!bg-surface-overlay !text-foreground-subtle"
                    }`}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                </div>
              </form>
              <p className="text-center text-[11px] mt-2.5 !text-foreground-subtle">
                Hive may make mistakes — verify important information
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
