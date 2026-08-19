import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { useMethod } from "../context/MethodContext";
import { eventLookup, methodLabels, summaries } from "../lib/data";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/Card";
import { Badge } from "../components/Badge";
import { Icon } from "../components/Icon";
import { AiSummaryCard } from "../components/AiSummaryCard";
import { ChartTooltip } from "../components/ChartTooltip";
import { eventDiagnosticSummary } from "../lib/summaryTemplates";
import { ordinal } from "../lib/format";
import type { LayoutContext } from "../components/Layout";

const tierTone: Record<string, "primary" | "tertiary" | "error"> = {
  "Top Quartile": "primary",
  "Mid-Range": "tertiary",
  "Bottom Quartile": "error",
};

export function EventDiagnostics() {
  const { method } = useMethod();
  const { search } = useOutletContext<LayoutContext>();
  const events = eventLookup[method];
  const programAvg = summaries[method].incrementalLiftPct;
  const [query, setQuery] = useState("");

  const activeQuery = query || search;

  const matches = useMemo(() => {
    if (!activeQuery) return [];
    const q = activeQuery.toLowerCase();
    return events.filter((e) => e.eventId.toLowerCase().includes(q)).slice(0, 8);
  }, [events, activeQuery]);

  const selected = useMemo(
    () => events.find((e) => e.eventId.toLowerCase() === activeQuery.toLowerCase()),
    [events, activeQuery]
  );

  const compareData = selected
    ? [
        { name: selected.eventId, value: selected.meanLiftPct, isSelected: true },
        { name: "Peer Avg (8 nearest)", value: selected.peerAvgLiftPct, isSelected: false },
        { name: "Program Avg", value: programAvg, isSelected: false },
      ]
    : [];

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Event Diagnostics"
        subtitle="Compares a selected program against comparable events to surface why its lift and ROI landed where they did — associational evidence, not a causal claim."
      />

      <Card className="p-6 mb-6">
        <label className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2 block">
          Select Event to Diagnose
        </label>
        <div className="relative">
          <Icon name="tag" className="absolute left-4 top-1/2 -translate-y-1/2 !text-lg text-on-surface-variant" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. EVT-0028"
            className="w-full bg-surface-bright border border-white/10 rounded-lg py-3 pl-12 pr-4 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 font-body"
          />
        </div>
        {query && !selected && matches.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {matches.map((m) => (
              <button
                key={m.eventId}
                onClick={() => setQuery(m.eventId)}
                className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-primary/15 hover:text-primary text-sm text-on-surface-variant transition-colors"
              >
                {m.eventId}
              </button>
            ))}
          </div>
        )}
      </Card>

      {selected && (
        <div className="animate-fade-in">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="p-6" glass>
              <p className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">Percentile Rank</p>
              <p className="font-display text-4xl text-primary">{ordinal(selected.percentile)}</p>
              <p className="text-sm text-on-surface-variant mt-2">z-score {selected.zScore.toFixed(2)}</p>
            </Card>
            <Card className="p-6" glass>
              <p className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">Diagnostic Tier</p>
              <Badge tone={tierTone[selected.diagnosticTier]} className="text-sm">
                {selected.diagnosticTier}
              </Badge>
              <p className="text-sm text-on-surface-variant mt-3">{selected.diagnosticNote}</p>
            </Card>
            <Card className="p-6" glass>
              <p className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">
                vs. Peer Average
              </p>
              <p className={`font-display text-4xl ${selected.peerDeltaPct >= 0 ? "text-primary" : "text-error"}`}>
                {selected.peerDeltaPct >= 0 ? "+" : ""}
                {selected.peerDeltaPct.toFixed(1)}pp
              </p>
              <p className="text-sm text-on-surface-variant mt-2">
                8 nearest events by matched-pair volume
              </p>
            </Card>
          </section>

          <Card className="p-6 mb-6">
            <CardHeader title="Lift vs. Comparable Programs" subtitle="Mean incremental lift %" />
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareData} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fill: "var(--color-on-surface-variant)", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <ReferenceLine x={0} stroke="var(--color-outline-variant)" />
                  <Tooltip cursor={{ fill: "var(--color-hover-overlay)" }} content={<ChartTooltip formatter={(item) => `${Number(item.value).toFixed(1)}%`} />} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {compareData.map((d, i) => (
                      <Cell key={i} fill={d.isSelected ? "var(--color-primary)" : "var(--color-surface-container-highest)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <AiSummaryCard title="AI Diagnostic Summary" text={eventDiagnosticSummary(selected, method)} />
        </div>
      )}

      {!selected && activeQuery && (
        <Card className="p-10 text-center text-on-surface-variant">No exact match for “{activeQuery}.”</Card>
      )}
      {!activeQuery && (
        <Card className="p-10 text-center text-on-surface-variant">
          <Icon name="troubleshoot" className="!text-4xl mb-3 opacity-40" />
          <p>Select an event above to run the effectiveness diagnostic.</p>
        </Card>
      )}
    </div>
  );
}
