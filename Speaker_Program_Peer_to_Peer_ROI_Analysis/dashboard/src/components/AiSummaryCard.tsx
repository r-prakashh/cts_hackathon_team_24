import { Icon } from "./Icon";

export function AiSummaryCard({ title = "AI Summary", text }: { title?: string; text: string }) {
  return (
    <div className="rounded-card border border-secondary/20 bg-gradient-to-br from-secondary/[0.06] to-transparent p-6">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="auto_awesome" className="!text-lg text-secondary" />
        <h3 className="font-label text-[11px] uppercase tracking-wider text-secondary font-semibold">{title}</h3>
      </div>
      <p className="font-body text-[15px] leading-relaxed text-on-surface whitespace-pre-line">{text}</p>
      <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mt-4 pt-3 border-t border-white/5 flex items-center gap-1.5">
        <Icon name="verified" className="!text-xs" />
        Generated deterministically from the figures above — no figure is invented or estimated.
      </p>
    </div>
  );
}
