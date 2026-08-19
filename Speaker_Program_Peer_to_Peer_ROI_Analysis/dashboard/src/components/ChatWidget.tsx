import { useEffect, useRef, useState } from "react";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { answerQuestion, STARTER_QUESTIONS } from "../lib/assistant";
import { methodLabels } from "../lib/data";
import { Icon } from "./Icon";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

let nextId = 1;

/**
 * Floating chat entry point, mounted once in Layout so it persists (state and
 * all) across every page and route change. Currently backed by the same
 * rule-based engine as the full "Ask the Dashboard" page — see
 * lib/assistant.ts for why, and the project manual for the upgrade path to a
 * real LLM behind a backend.
 */
export function ChatWidget() {
  const { method } = useMethod();
  const { valuePerRx } = useValueAssumption();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nextId++,
      role: "assistant",
      text: `Hi — ask me anything about this dashboard's ${methodLabels[method]} data. I'm rule-based, not a generative LLM, so I'll never invent a number.`,
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = { id: nextId++, role: "user", text: trimmed };
    const { text: answerText } = answerQuestion(trimmed, method, valuePerRx);
    const assistantMsg: ChatMessage = { id: nextId++, role: "assistant", text: answerText };
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
  }

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          className="fixed z-50 bottom-[168px] lg:bottom-24 right-5 w-[min(380px,calc(100vw-2.5rem))] h-[min(560px,calc(100vh-11rem))] bg-surface-container border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in"
          role="dialog"
          aria-label="Ask the Dashboard chat"
        >
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-surface-container-low shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0">
                <Icon name="smart_toy" className="!text-base text-on-primary" />
              </span>
              <div>
                <p className="font-headline text-sm text-on-surface leading-tight">Ask the Dashboard</p>
                <p className="font-label text-[9px] uppercase tracking-wider text-on-surface-variant">
                  {methodLabels[method]}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-bright transition-colors"
            >
              <Icon name="close" className="!text-lg" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-primary text-on-primary rounded-br-sm"
                      : "bg-surface-bright text-on-surface rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 p-3 shrink-0">
            {messages.length < 2 && (
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {STARTER_QUESTIONS.slice(0, 3).map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary/15 hover:text-primary text-[11px] text-on-surface-variant transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                className="flex-1 bg-surface-bright border border-white/10 rounded-full py-2 px-3.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 font-body"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
                aria-label="Send"
              >
                <Icon name="send" className="!text-base" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        className="fixed z-40 bottom-24 lg:bottom-5 right-5 h-14 w-14 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary shadow-xl flex items-center justify-center hover:opacity-90 active:scale-95 transition-all"
      >
        <Icon name={open ? "close" : "chat_bubble"} className="!text-2xl" />
      </button>
    </>
  );
}
