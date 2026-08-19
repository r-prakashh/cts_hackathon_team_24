import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Dot } from "recharts";
import { useMethod } from "../context/MethodContext";
import { summaries, eventTrends, topEvents, methodLabels } from "../lib/data";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { Card, CardHeader } from "../components/Card";
import { ChartTooltip } from "../components/ChartTooltip";
import { formatCurrency, formatPct } from "../lib/format";

export function EventPerformance() {
  const { method } = useMethod();
  const s = summaries[method];
  const trend = eventTrends[method];
  const top = topEvents[method];
  const otherMethod = method === "nnm" ? "rule_based" : "nnm";
  const otherCost = summaries[otherMethod].costPerIncrementalRx;

  const avgTopLift = top.reduce((sum, e) => sum + e.meanLiftPct, 0) / top.length;
  const maxVolume = Math.max(...top.map((e) => e.nPairs));

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Event Performance"
        subtitle="ROI analysis & impact trajectory across every matched speaker event."
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <KpiCard
          label="Net Incremental Rx"
          icon="trending_up"
          accent="primary"
          value={s.totalIncrementalLift.toLocaleString()}
          delta={formatPct(s.incrementalLiftPct, 1, true)}
          deltaTone="primary"
          sublabel="Scripts attributable to program exposure"
        />
        <KpiCard
          label="P-Value Significance"
          icon="analytics"
          accent="tertiary"
          value={s.pValueLabel}
          delta={s.significant ? "Highly Significant" : "Not Significant"}
          deltaTone={s.significant ? "primary" : "error"}
          sublabel={`t-test across ${s.nPairs.toLocaleString()} matched pairs`}
        />
        <KpiCard
          label="Cost per Incr. Rx"
          icon="attach_money"
          accent="accent-teal"
          value={formatCurrency(s.costPerIncrementalRx, 2)}
          sublabel={`vs ${formatCurrency(otherCost, 2)} for ${methodLabels[otherMethod]}`}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 p-6">
          <CardHeader title="Incremental Rx Lift Trajectory" subtitle="Mean lift % per event, in chronological sequence" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: -20, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="eventId" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} width={40} />
                <Tooltip content={<ChartTooltip formatter={(item) => `Mean lift: ${Number(item.value).toFixed(1)}%`} />} />
                <Line
                  type="monotone"
                  dataKey="meanLiftPct"
                  stroke="var(--color-secondary)"
                  strokeWidth={2.5}
                  dot={<Dot r={2.5} fill="var(--color-secondary)" strokeWidth={0} />}
                  activeDot={{ r: 5, fill: "var(--color-tertiary)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between bg-gradient-to-br from-surface-bright/40 to-surface-container border-t border-t-tertiary/20">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-tertiary !text-xl">workspace_premium</span>
              <h3 className="font-label text-[11px] text-on-surface uppercase tracking-wider">Top Event Efficacy</h3>
            </div>
            <p className="font-body text-sm text-on-surface-variant mb-6">
              Highest-performing events are driving outsized prescriptive lift relative to the program average.
            </p>
          </div>
          <div className="text-center py-6 relative">
            <div className="absolute inset-0 bg-tertiary/5 blur-2xl rounded-full" />
            <span className="font-display text-5xl text-tertiary relative z-10">{formatPct(avgTopLift, 1, true)}</span>
            <p className="font-label text-sm text-on-surface mt-2 relative z-10">Average Rx Lift</p>
            <p className="font-body text-xs text-on-surface-variant mt-1 relative z-10">Among top 6 events</p>
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <CardHeader title="Top Performing Events" subtitle="Ranked by total incremental Rx contributed" />
        <div className="flex flex-col gap-3">
          {top.map((e) => (
            <div
              key={e.eventId}
              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 p-4 bg-surface-bright rounded-lg border border-white/5 hover:border-white/10 transition-colors"
            >
              <div className="sm:w-28 shrink-0">
                <span className="font-headline text-lg text-on-surface">{e.eventId}</span>
                <span className="block text-xs text-on-surface-variant">{e.nPairs} matched pairs</span>
              </div>
              <div className="flex-1 flex items-center gap-3">
                <div className="flex-1 bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: `${(e.nPairs / maxVolume) * 100}%` }} />
                </div>
                <span className="font-label text-xs text-on-surface-variant w-20 text-right">
                  {e.totalLift.toLocaleString()} Rx
                </span>
              </div>
              <div className="sm:w-24 text-right shrink-0">
                <div className="font-headline text-xl text-tertiary">{formatPct(e.meanLiftPct, 1, true)}</div>
                <div className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider">Mean lift</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
