import { useEffect, useRef, useState } from "react";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { answerQuestion, STARTER_QUESTIONS } from "../lib/assistant";
import { methodLabels } from "../lib/data";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/Card";
import { Icon } from "../components/Icon";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

let nextId = 1;

export function AskAssistant() {
  const { method } = useMethod();
  const { valuePerRx } = useValueAssumption();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nextId++,
      role: "assistant",
      text: `Hi — I'm a rule-based assistant scoped to this dashboard's ${methodLabels[method]} data. Ask me about a specific event, method comparison, match quality, outliers, or overall ROI.`,
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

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
    <div className="flex flex-col h-[calc(100vh-160px)]">
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Ask the Dashboard"
        subtitle="A rule-based assistant that answers from this dashboard's precomputed figures — no LLM call, nothing leaves your browser."
      />

      <div className="mb-4 flex items-start gap-3 rounded-card border border-secondary/20 bg-secondary/[0.05] p-4">
        <Icon name="shield" className="!text-xl text-secondary mt-0.5 shrink-0" />
        <p className="text-sm text-on-surface-variant">
          This is pattern-matching over precomputed data, not a generative LLM. It will never invent a number — if it
          can't map your question to something it has computed, it says so.
        </p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 whitespace-pre-line text-[15px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-on-primary rounded-br-sm"
                    : "bg-surface-bright text-on-surface rounded-bl-sm"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="flex items-center gap-1.5 mb-1.5 text-secondary">
                    <Icon name="smart_toy" className="!text-sm" />
                    <span className="font-label text-[10px] uppercase tracking-wider">Assistant</span>
                  </div>
                )}
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 p-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-primary/15 hover:text-primary text-xs text-on-surface-variant transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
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
              placeholder="e.g. Why did EVT-0028 underperform?"
              className="flex-1 bg-surface-bright border border-white/10 rounded-full py-2.5 px-4 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 font-body"
            />
            <button
              type="submit"
              className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
              aria-label="Send"
            >
              <Icon name="send" />
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
