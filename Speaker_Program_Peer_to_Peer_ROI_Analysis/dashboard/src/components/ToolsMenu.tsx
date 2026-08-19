import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "./Icon";

const items = [
  {
    to: "/event-lookup",
    icon: "search_insights",
    title: "Event ROI Lookup",
    desc: "Look up a single event's ROI and get a plain-English summary",
  },
  {
    to: "/diagnostics",
    icon: "troubleshoot",
    title: "Event Diagnostics",
    desc: "Why an event's lift was high or low vs. comparable programs",
  },
  {
    to: "/feedback",
    icon: "reviews",
    title: "Feedback Analysis",
    desc: "HCP satisfaction ratings, themes, and sentiment by segment",
  },
  {
    to: "/ask",
    icon: "forum",
    title: "Ask the Dashboard",
    desc: "Chat-style Q&A over this dashboard's data — no LLM, no key needed",
  },
];

export function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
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
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Analysis tools"
        className={`p-2 rounded-full transition-colors flex items-center gap-1 ${
          open ? "text-primary bg-surface-bright" : "text-on-surface-variant hover:text-primary hover:bg-surface-bright"
        }`}
      >
        <Icon name="apps" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 bg-surface-container-high border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in"
        >
          <div className="px-4 py-3 border-b border-white/5">
            <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">Analysis Tools</p>
          </div>
          <div className="py-1">
            {items.map((item) => (
              <button
                key={item.to}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate(item.to);
                }}
                className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-surface-bright transition-colors"
              >
                <Icon name={item.icon} className="!text-xl text-secondary mt-0.5" />
                <span>
                  <span className="block font-body text-sm font-medium text-on-surface">{item.title}</span>
                  <span className="block text-xs text-on-surface-variant mt-0.5">{item.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
