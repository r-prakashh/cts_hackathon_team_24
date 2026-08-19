import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="font-label text-xs tracking-[0.15em] uppercase text-secondary mb-2">{eyebrow}</p>
        )}
        <h1 className="font-display text-[32px] md:text-[44px] leading-tight text-on-surface mb-2">{title}</h1>
        {subtitle && <p className="font-body text-base md:text-lg text-on-surface-variant max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-3 flex-wrap">{actions}</div>}
    </header>
  );
}
