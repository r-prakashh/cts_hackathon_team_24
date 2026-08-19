import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  glass = false,
}: {
  children: ReactNode;
  className?: string;
  glass?: boolean;
}) {
  return (
    <div
      className={`rounded-card border border-white/5 ${
        glass ? "glass-panel" : "bg-surface-container"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div>
        <h3 className="font-headline text-xl text-on-surface">{title}</h3>
        {subtitle && <p className="font-body text-sm text-on-surface-variant mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
