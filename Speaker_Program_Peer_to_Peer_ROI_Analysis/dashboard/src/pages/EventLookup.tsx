import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { eventLookup, methodLabels } from "../lib/data";
import { recomputeEventRows } from "../lib/recompute";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Icon } from "../components/Icon";
import { AiSummaryCard } from "../components/AiSummaryCard";
import { eventRoiSummary } from "../lib/summaryTemplates";
import { formatCurrency, formatMultiple } from "../lib/format";
import type { LayoutContext } from "../components/Layout";

const recTone: Record<string, "primary" | "tertiary" | "error"> = {
  Increase: "primary",
  Maintain: "tertiary",
  Decrease: "error",
};

export function EventLookup() {
  const { method } = useMethod();
  const { valuePerRx } = useValueAssumption();
  const { search } = useOutletContext<LayoutContext>();
  const events = useMemo(() => recomputeEventRows(eventLookup[method], valuePerRx), [method, valuePerRx]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeQuery = query || search;

  const matches = useMemo(() => {
    if (!activeQuery) return [];
    const q = activeQuery.toLowerCase();
    return events.filter((e) => e.eventId.toLowerCase().includes(q)).slice(0, 8);
  }, [events, activeQuery]);

  const selected = useMemo(
    () => events.find((e) => e.eventId.toLowerCase() === (selectedId ?? activeQuery).toLowerCase()),
    [events, selectedId, activeQuery]
  );

  const best = useMemo(() => [...events].sort((a, b) => b.roiMultiple - a.roiMultiple)[0], [events]);
  const worst = useMemo(() => [...events].sort((a, b) => a.roiMultiple - b.roiMultiple)[0], [events]);

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Event-Level ROI Lookup"
        subtitle="Look up any speaker program by Event ID for its computed results, a fixed-threshold spend recommendation, and a plain-English summary."
      />

      <Card className="p-6 mb-6">
        <label className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2 block">
          Enter Event ID
        </label>
        <div className="relative">
          <Icon name="tag" className="absolute left-4 top-1/2 -translate-y-1/2 !text-lg text-on-surface-variant" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedId(null);
            }}
            placeholder="e.g. EVT-0047"
            className="w-full bg-surface-bright border border-white/10 rounded-lg py-3 pl-12 pr-4 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 font-body"
          />
        </div>
        {query && matches.length > 0 && !selected && (
          <div className="mt-3 flex flex-wrap gap-2">
            {matches.map((m) => (
              <button
                key={m.eventId}
                onClick={() => {
                  setSelectedId(m.eventId);
                  setQuery(m.eventId);
                }}
                className="px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-primary/15 hover:text-primary text-sm text-on-surface-variant transition-colors"
              >
                {m.eventId}
              </button>
            ))}
          </div>
        )}
        {query && matches.length === 0 && (
          <p className="text-sm text-on-surface-variant mt-3">No event matches “{query}.”</p>
        )}
        <div className="flex items-center gap-2 mt-4 text-xs text-on-surface-variant">
          <span>Quick picks:</span>
          <button onClick={() => { setQuery(best.eventId); setSelectedId(best.eventId); }} className="text-primary hover:underline">
            Best ROI ({best.eventId})
          </button>
          <span>·</span>
          <button onClick={() => { setQuery(worst.eventId); setSelectedId(worst.eventId); }} className="text-primary hover:underline">
            Worst ROI ({worst.eventId})
          </button>
        </div>
      </Card>

      {selected && (
        <div className="animate-fade-in">
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-5" glass>
              <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Matched HCPs</p>
              <p className="font-headline text-2xl text-on-surface">{selected.nPairs}</p>
            </Card>
            <Card className="p-5" glass>
              <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Incremental Rx Lift</p>
              <p className="font-headline text-2xl text-on-surface">{selected.totalLift.toLocaleString()}</p>
            </Card>
            <Card className="p-5" glass>
              <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Incremental Value</p>
              <p className="font-headline text-2xl text-secondary">{formatCurrency(selected.incrementalValue)}</p>
            </Card>
            <Card className="p-5" glass>
              <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Program Spend</p>
              <p className="font-headline text-2xl text-on-surface">{formatCurrency(selected.programSpend)}</p>
            </Card>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card className="p-6 flex items-center justify-between">
              <div>
                <p className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">ROI</p>
                <p className="font-display text-4xl text-tertiary">{formatMultiple(selected.roiMultiple)}</p>
              </div>
              <Icon name="trending_up" className="!text-4xl text-tertiary opacity-50" />
            </Card>
            <Card className="p-6 flex items-center justify-between">
              <div>
                <p className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant mb-2">
                  Recommendation
                </p>
                <div className="flex items-center gap-3">
                  <Badge tone={recTone[selected.recommendation]}>{selected.recommendation}</Badge>
                  <span className="font-headline text-xl text-on-surface">{selected.suggestedSpendChange}</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-2">Suggested future spend change</p>
              </div>
            </Card>
          </section>

          <AiSummaryCard text={eventRoiSummary(selected, method)} />
        </div>
      )}

      {!selected && activeQuery && (
        <Card className="p-10 text-center text-on-surface-variant">
          No exact match for “{activeQuery}.” Pick a suggestion above or try another Event ID.
        </Card>
      )}

      {!activeQuery && (
        <Card className="p-10 text-center text-on-surface-variant">
          <Icon name="search_insights" className="!text-4xl mb-3 opacity-40" />
          <p>Enter an Event ID above to pull its computed ROI results.</p>
        </Card>
      )}
    </div>
  );
}
