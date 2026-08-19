import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { summaries, eventTrends, methodLabels } from "../lib/data";
import { recomputeSummary } from "../lib/recompute";
import { formatCompactCurrency, formatMultiple, formatPct } from "../lib/format";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { Card, CardHeader } from "../components/Card";
import { Badge } from "../components/Badge";
import { ChartTooltip } from "../components/ChartTooltip";

export function Overview() {
  const { method } = useMethod();
  const { valuePerRx } = useValueAssumption();
  const s = recomputeSummary(summaries[method], valuePerRx);
  const trend = eventTrends[method];

  const cumulative = useMemo(() => {
    let running = 0;
    return trend.map((p) => {
      running += p.totalLift;
      return { ...p, cumulative: Math.round(running) };
    });
  }, [trend]);

  const benefitPct = (s.estimatedBusinessValue / (s.estimatedBusinessValue + s.programSpendAllocated)) * 100;
  const costPct = 100 - benefitPct;

  const otherMethod = method === "nnm" ? "rule_based" : "nnm";
  const compareData = [
    { name: methodLabels[method], roi: s.roiMultiple, active: true },
    { name: methodLabels[otherMethod], roi: recomputeSummary(summaries[otherMethod], valuePerRx).roiMultiple, active: false },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Speaker Program · Peer-to-Peer"
        title="Overview — ROI Analysis"
        subtitle={`High-level executive summary of return on investment and prescription impact, computed via difference-in-differences on the ${methodLabels[method]} matched cohort.`}
        actions={
          <Badge tone={s.significant ? "primary" : "neutral"} icon="verified">
            p {s.pValueLabel} · statistically significant
          </Badge>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <KpiCard
          label="Total ROI"
          icon="show_chart"
          accent="primary"
          value={formatMultiple(s.roiMultiple)}
          delta={`${formatPct(s.roiPct, 0, true)} return`}
          deltaTone="primary"
          sublabel={`Aggregate return across ${s.nEvents} matched events`}
        />
        <KpiCard
          label="Incremental Rx Lift"
          icon="medication"
          accent="secondary"
          value={formatPct(s.incrementalLiftPct, 1, true)}
          delta={`${s.totalIncrementalLift.toLocaleString()} scripts`}
          deltaTone="secondary"
          sublabel={`Across ${s.nPairs.toLocaleString()} matched HCP pairs`}
        />
        <div className="bg-surface-container rounded-card p-6 border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl bg-tertiary/10 group-hover:opacity-150 transition-opacity" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label text-[11px] tracking-wider uppercase font-semibold text-on-surface-variant">
                Cost vs Benefit
              </span>
              <span className="material-symbols-outlined !text-lg text-tertiary opacity-70">balance</span>
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant">Benefit ({formatCompactCurrency(s.estimatedBusinessValue)})</span>
                <span className="font-bold text-primary">{benefitPct.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${benefitPct}%` }} />
              </div>
              <div className="flex justify-between items-center text-sm mt-1.5">
                <span className="text-on-surface-variant">Cost ({formatCompactCurrency(s.programSpendAllocated)})</span>
                <span className="font-bold text-accent-orange">{costPct.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-accent-orange h-full rounded-full transition-all" style={{ width: `${costPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 p-6">
          <CardHeader title="ROI Lift by Event Sequence" subtitle="Mean incremental lift % per event, in chronological order" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: -20, right: 10, top: 10 }}>
                <defs>
                  <linearGradient id="liftGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="eventId" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} width={40} />
                <Tooltip
                  content={
                    <ChartTooltip
                      formatter={(item) => `Mean lift: ${Number(item.value).toFixed(1)}%`}
                    />
                  }
                />
                <Area type="monotone" dataKey="meanLiftPct" stroke="var(--color-primary)" strokeWidth={2} fill="url(#liftGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <CardHeader title="Model Comparison" subtitle="ROI multiple" />
          <div className="flex-1 flex flex-col justify-center gap-6">
            {compareData.map((d) => (
              <div key={d.name}>
                <div className="flex justify-between items-baseline mb-2">
                  <span className={`font-label text-xs uppercase tracking-wide ${d.active ? "text-primary" : "text-on-surface-variant"}`}>
                    {d.name}
                  </span>
                  <span className={`font-headline text-2xl ${d.active ? "text-primary" : "text-on-surface"}`}>
                    {formatMultiple(d.roi)}
                  </span>
                </div>
                <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${d.active ? "bg-gradient-to-r from-primary to-secondary" : "bg-outline-variant"}`}
                    style={{ width: `${Math.min(100, (d.roi / Math.max(...compareData.map((c) => c.roi))) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="font-body text-xs text-on-surface-variant mt-6 pt-4 border-t border-white/5">
            Switch the matching method in the sidebar to explore either model in full detail.
          </p>
        </Card>
      </section>

      <Card className="p-6">
        <CardHeader title="Cumulative Incremental Rx" subtitle="Running total of prescription lift across matched events" />
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cumulative} margin={{ left: -20, right: 10, top: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
              <XAxis dataKey="eventId" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} width={44} />
              <Tooltip content={<ChartTooltip formatter={(item) => `Cumulative Rx: ${Number(item.value).toLocaleString()}`} />} />
              <Bar dataKey="cumulative" fill="var(--color-secondary)" radius={[3, 3, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
