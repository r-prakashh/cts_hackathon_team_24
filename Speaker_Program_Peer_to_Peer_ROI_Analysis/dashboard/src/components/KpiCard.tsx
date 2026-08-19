import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function KpiCard({
  label,
  value,
  icon,
  delta,
  deltaTone = "primary",
  sublabel,
  accent = "primary",
  children,
}: {
  label: string;
  value: ReactNode;
  icon: string;
  delta?: string;
  deltaTone?: "primary" | "secondary" | "error";
  sublabel?: string;
  accent?: "primary" | "secondary" | "tertiary" | "accent-teal";
  children?: ReactNode;
}) {
  const deltaClasses = {
    primary: "text-primary bg-primary/10",
    secondary: "text-secondary bg-secondary/10",
    error: "text-error bg-error/10",
  }[deltaTone];

  const accentText = {
    primary: "text-primary",
    secondary: "text-secondary",
    tertiary: "text-tertiary",
    "accent-teal": "text-accent-teal",
  }[accent];

  const accentGlow = {
    primary: "bg-primary/10",
    secondary: "bg-secondary/10",
    tertiary: "bg-tertiary/10",
    "accent-teal": "bg-accent-teal/10",
  }[accent];

  return (
    <div className="bg-surface-container rounded-card p-6 relative overflow-hidden group border border-white/5 hover:border-white/10 transition-colors">
      <div
        className={`absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl ${accentGlow} group-hover:opacity-150 transition-opacity`}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <span className="font-label text-[11px] tracking-wider uppercase font-semibold text-on-surface-variant">
            {label}
          </span>
          <Icon name={icon} className={`!text-lg ${accentText} opacity-70`} />
        </div>
        <div className="flex items-end gap-3 flex-wrap">
          <span className={`font-headline text-4xl ${accentText}`}>{value}</span>
          {delta && (
            <span className={`text-xs font-semibold mb-1.5 px-2 py-0.5 rounded flex items-center gap-1 ${deltaClasses}`}>
              {delta}
            </span>
          )}
        </div>
        {sublabel && <p className="font-body text-sm text-on-surface-variant mt-2">{sublabel}</p>}
        {children}
      </div>
    </div>
  );
}
