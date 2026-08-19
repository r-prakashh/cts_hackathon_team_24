import type { ReactNode } from "react";

type Tone = "primary" | "tertiary" | "secondary" | "error" | "neutral";

const toneClasses: Record<Tone, string> = {
  primary: "bg-primary/15 text-primary border-primary/30",
  tertiary: "bg-tertiary/15 text-tertiary border-tertiary/30",
  secondary: "bg-secondary/15 text-secondary border-secondary/30",
  error: "bg-error/15 text-error border-error/30",
  neutral: "bg-surface-bright text-on-surface-variant border-white/10",
};

export function Badge({
  children,
  tone = "neutral",
  icon,
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-label text-[11px] tracking-wider uppercase font-semibold px-2.5 py-1 rounded-full border ${toneClasses[tone]} ${className}`}
    >
      {icon && <span className="material-symbols-outlined !text-[13px]">{icon}</span>}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: "Balanced" | "Marginal" | "Imbalanced" }) {
  const tone: Tone = status === "Balanced" ? "primary" : status === "Marginal" ? "tertiary" : "error";
  return <Badge tone={tone}>{status}</Badge>;
}
