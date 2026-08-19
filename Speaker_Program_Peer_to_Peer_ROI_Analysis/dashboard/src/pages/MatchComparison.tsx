import { useOutletContext } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { summaries, balance, methodLabels } from "../lib/data";
import { recomputeSummary } from "../lib/recompute";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/Card";
import { StatusBadge } from "../components/Badge";
import { ChartTooltip } from "../components/ChartTooltip";
import type { Method } from "../lib/types";
import type { LayoutContext } from "../components/Layout";

const methodOrder: Method[] = ["rule_based", "nnm"];

export function MatchComparison() {
  const { method } = useMethod();
  const { valuePerRx } = useValueAssumption();
  const { search } = useOutletContext<LayoutContext>();
  const s = recomputeSummary(summaries[method], valuePerRx);
  const b = balance[method];

  const roiCompareData = methodOrder.map((m) => ({
    name: methodLabels[m],
    roi: recomputeSummary(summaries[m], valuePerRx).roiMultiple,
    active: m === method,
  }));

  const filteredRows = b.rows.filter((r) => r.covariate.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Match Comparison"
        subtitle="Evaluating the statistical rigor of event control groups. High quality scores indicate robust causal inference models for Rx lift analysis."
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6" glass>
          <div className="flex items-center gap-2 mb-3 text-primary">
            <span className="material-symbols-outlined !text-xl">group</span>
            <span className="font-label text-[11px] uppercase tracking-wider">Matched Events</span>
          </div>
          <div className="font-display text-4xl text-on-surface">{b.matchedEvents}</div>
          <div className="text-on-surface-variant text-sm mt-2">{b.matchedPairs.toLocaleString()} matched pairs</div>
        </Card>
        <Card className="p-6 relative overflow-hidden" glass>
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-tertiary/10 rounded-full blur-xl" />
          <div className="flex items-center gap-2 mb-3 text-tertiary relative z-10">
            <span className="material-symbols-outlined !text-xl">verified</span>
            <span className="font-label text-[11px] uppercase tracking-wider">Quality Score</span>
          </div>
          <div className="font-display text-4xl text-tertiary relative z-10">{b.qualityScore}</div>
          <div className="text-on-surface-variant text-sm mt-2 relative z-10">
            Based on pre-period covariate balance
          </div>
        </Card>
        <Card className="p-6" glass>
          <div className="flex items-center gap-2 mb-3 text-accent-teal">
            <span className="material-symbols-outlined !text-xl">compress</span>
            <span className="font-label text-[11px] uppercase tracking-wider">Lift Variance (SD)</span>
          </div>
          <div className="font-display text-4xl text-accent-teal">{b.liftStdPct}%</div>
          <div className="text-on-surface-variant text-sm mt-2">Std. dev. of per-pair lift %</div>
        </Card>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6">
          <CardHeader title="ROI Comparison by Method" subtitle="ROI multiple, matched-pair sample" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roiCompareData} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}x`} width={36} />
                <Tooltip content={<ChartTooltip formatter={(item) => `ROI: ${Number(item.value).toFixed(1)}x`} />} cursor={{ fill: "var(--color-hover-overlay)" }} />
                <Bar dataKey="roi" radius={[6, 6, 0, 0]} maxBarSize={64}>
                  {roiCompareData.map((d, i) => (
                    <Cell key={i} fill={d.active ? "var(--color-tertiary)" : "var(--color-surface-container-highest)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="p-6 flex items-center justify-between" glass>
            <div>
              <h3 className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">
                Matched Pair Confidence
              </h3>
              <div className="text-3xl font-headline text-on-surface mb-1">
                {b.qualityScore >= 90 ? "Excellent" : b.qualityScore >= 70 ? "Good" : "Fair"}
              </div>
              <div className="text-sm text-tertiary flex items-center gap-1">
                <span className="material-symbols-outlined !text-base">check_circle</span>
                {s.significant ? "Validated matches" : "Under review"}
              </div>
            </div>
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-surface-container-highest)" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  strokeDasharray={`${b.qualityScore} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-label text-sm text-on-surface">
                N={(b.matchedPairs / 1000).toFixed(1)}k
              </div>
            </div>
          </Card>

          <Card className="p-6 flex-1" glass>
            <h3 className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-4">
              Rx Lift Range (95% CI)
            </h3>
            <div className="flex items-center gap-4">
              <span className="text-xs text-on-surface-variant w-14">Lower</span>
              <div className="flex-1 h-2 rounded-full bg-surface-container-high relative">
                <div
                  className="absolute h-full bg-primary/40 rounded-full"
                  style={{
                    left: `${Math.max(0, s.liftCiLowPct)}%`,
                    width: `${Math.max(2, s.liftCiHighPct - s.liftCiLowPct)}%`,
                  }}
                />
                <div
                  className="absolute w-1 h-4 -top-1 bg-primary rounded-full"
                  style={{ left: `${s.incrementalLiftPct}%` }}
                />
              </div>
              <span className="text-xs text-on-surface-variant w-14 text-right">Upper</span>
            </div>
            <div className="flex justify-between mt-2 text-xs font-label text-on-surface-variant">
              <span>{s.liftCiLowPct.toFixed(1)}%</span>
              <span className="text-primary font-semibold">{s.incrementalLiftPct.toFixed(1)}% mean</span>
              <span>{s.liftCiHighPct.toFixed(1)}%</span>
            </div>
          </Card>
        </div>
      </section>

      <Card className="overflow-hidden">
        <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center flex-wrap gap-3">
          <h3 className="font-headline text-xl text-on-surface">Covariate Balance</h3>
          <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
            {filteredRows.length} of {b.rows.length} rows
          </span>
        </div>
        <div className="w-full overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container/50">
              <tr>
                {["Covariate", "Test Mean", "Control Mean", "Std. Bias (%)", "Status"].map((h) => (
                  <th key={h} className="px-6 py-3 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRows.map((r) => (
                <tr key={r.covariate} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-3.5 text-on-surface">{r.covariate}</td>
                  <td className="px-6 py-3.5 text-on-surface-variant">{r.testMean.toLocaleString()}</td>
                  <td className="px-6 py-3.5 text-on-surface-variant">{r.controlMean.toLocaleString()}</td>
                  <td className="px-6 py-3.5 text-on-surface-variant">{r.stdBiasPct}%</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                    No covariates match “{search}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
