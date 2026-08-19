import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell,
  ZAxis,
} from "recharts";
import { useMethod } from "../context/MethodContext";
import { histograms, scatter, outliers, methodLabels } from "../lib/data";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/Card";
import { Badge } from "../components/Badge";
import { ChartTooltip } from "../components/ChartTooltip";
import { Icon } from "../components/Icon";
import type { LayoutContext } from "../components/Layout";

const drillDowns = [
  {
    to: "/match-comparison",
    icon: "compare_arrows",
    title: "Matching Method",
    desc: "Compare covariate balance and match quality between Rule-Based and Nearest Neighbor cohorts.",
    color: "text-secondary",
  },
  {
    to: "/event-performance",
    icon: "timeline",
    title: "Event Performance",
    desc: "Drill into per-event lift trajectories and identify the strongest speaker events.",
    color: "text-tertiary",
  },
  {
    to: "/roi-analysis",
    icon: "summarize",
    title: "Executive Summary",
    desc: "Full cost-to-impact breakdown and model recommendation for leadership review.",
    color: "text-primary",
  },
];

export function RxImpact() {
  const { method } = useMethod();
  const { search } = useOutletContext<LayoutContext>();
  const hist = histograms[method];
  const pts = scatter[method];
  const out = outliers[method];

  const filteredOutliers = out.filter((o) => o.eventId.toLowerCase().includes(search.toLowerCase()));

  const scatterWithFlag = useMemo(
    () =>
      pts.map((p) => ({
        ...p,
        matched: search ? p.eventId.toLowerCase().includes(search.toLowerCase()) : true,
      })),
    [pts, search]
  );

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Rx Impact — ROI Analysis"
        subtitle="Evaluating prescription lift distribution, outliers, and temporal trends across matched HCP pairs."
      />

      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
        <Card className="md:col-span-4 p-6 relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <span className="material-symbols-outlined text-error opacity-80">warning</span>
          </div>
          <h3 className="font-headline text-lg text-on-surface mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-error" /> Outlier Events
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin pr-1">
            {filteredOutliers.map((o) => (
              <div key={o.eventId} className="p-4 bg-surface-bright rounded-lg border border-error/20">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-label text-xs text-error font-semibold">{o.eventId}</span>
                  <Badge tone={o.direction === "positive" ? "primary" : "error"}>
                    z={o.zScore.toFixed(1)}
                  </Badge>
                </div>
                <p className="font-body text-sm text-on-surface-variant">
                  Mean lift of {o.meanLiftPct.toFixed(1)}% across {o.nPairs} pairs —{" "}
                  {o.direction === "positive" ? "far above" : "far below"} the program average.
                </p>
              </div>
            ))}
            {filteredOutliers.length === 0 && (
              <p className="text-sm text-on-surface-variant py-4 text-center">No outliers match “{search}”.</p>
            )}
          </div>
        </Card>

        <Card className="md:col-span-8 p-6">
          <CardHeader title="Incremental Lift Distribution" subtitle="Per-pair lift %, winsorized at ±100%/200%" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hist} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="bin" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} interval={2} />
                <YAxis tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  content={
                    <ChartTooltip formatter={(item) => `${item.value} pairs`} />
                  }
                  cursor={{ fill: "var(--color-hover-overlay)" }}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                  {hist.map((b, i) => (
                    <Cell key={i} fill={Number(b.bin) < 0 ? "var(--color-accent-orange)" : "var(--color-primary)"} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      <Card className="p-6 mb-6">
        <CardHeader title="Frequency vs. Impact" subtitle="Pre-period Rx volume (x) vs. incremental lift % (y) — sampled 350 matched pairs" />
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ left: 0, right: 20, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" />
              <XAxis
                type="number"
                dataKey="x"
                name="Pre-period Rx"
                tick={{ fill: "var(--color-outline)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                label={{ value: "Pre-Period Rx Volume", position: "insideBottom", offset: -5, fill: "var(--color-outline)", fontSize: 11 }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Lift %"
                tick={{ fill: "var(--color-outline)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
                width={44}
              />
              <ZAxis range={[24, 24]} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: "var(--color-cursor-line)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0].payload as { x: number; y: number; eventId: string };
                  return (
                    <div className="bg-surface-bright border border-white/10 rounded-lg px-3 py-2 shadow-xl text-xs text-on-surface">
                      <div className="font-label text-on-surface-variant mb-1">{p.eventId}</div>
                      <div>Pre-period Rx: {p.x}</div>
                      <div>Lift: {p.y.toFixed(1)}%</div>
                    </div>
                  );
                }}
              />
              <Scatter data={scatterWithFlag}>
                {scatterWithFlag.map((p, i) => (
                  <Cell
                    key={i}
                    fill={p.y >= 0 ? "var(--color-secondary)" : "var(--color-accent-orange)"}
                    fillOpacity={p.matched ? 0.85 : 0.15}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="mb-4">
        <h2 className="font-headline text-2xl text-on-surface">Explore Further</h2>
        <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent mt-3" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {drillDowns.map((d) => (
          <Link
            key={d.to}
            to={d.to}
            className="block bg-surface-container rounded-card p-6 border border-white/5 hover:bg-surface-container-high hover:border-white/10 transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <Icon name={d.icon} className={`!text-3xl ${d.color} group-hover:scale-110 transition-transform`} />
              <span className="font-label text-[11px] text-on-surface-variant bg-surface-variant px-2 py-1 rounded flex items-center gap-1">
                View <Icon name="arrow_forward" className="!text-sm" />
              </span>
            </div>
            <h4 className="font-body text-lg text-on-surface font-medium mb-2">{d.title}</h4>
            <p className="font-body text-sm text-on-surface-variant">{d.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
