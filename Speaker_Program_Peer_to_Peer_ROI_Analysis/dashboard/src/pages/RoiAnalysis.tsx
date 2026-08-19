import { useMemo } from "react";
import { useMethod } from "../context/MethodContext";
import { useValueAssumption } from "../context/ValueAssumptionContext";
import { summaries, methodLabels } from "../lib/data";
import { recomputeSummary } from "../lib/recompute";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/Card";
import { Badge } from "../components/Badge";
import { Icon } from "../components/Icon";
import { formatCompactCurrency, formatCurrency, formatMultiple, formatPct } from "../lib/format";
import type { Method, MethodSummary } from "../lib/types";

const methodOrder: Method[] = ["rule_based", "nnm"];
const methodIcon: Record<Method, string> = { rule_based: "architecture", nnm: "hub" };

export function RoiAnalysis() {
  const { method, setMethod } = useMethod();
  const { valuePerRx } = useValueAssumption();

  const live: Record<Method, MethodSummary> = useMemo(
    () => ({
      rule_based: recomputeSummary(summaries.rule_based, valuePerRx),
      nnm: recomputeSummary(summaries.nnm, valuePerRx),
    }),
    [valuePerRx]
  );

  const s = live[method];
  const recommended: Method = live.nnm.roiMultiple >= live.rule_based.roiMultiple ? "nnm" : "rule_based";

  const rows: { label: string; format: (m: Method) => string; higherIsBetter?: boolean; raw?: (m: Method) => number }[] = [
    { label: "Matched Pairs", format: (m) => live[m].nPairs.toLocaleString(), raw: (m) => live[m].nPairs, higherIsBetter: true },
    { label: "Matched Events", format: (m) => live[m].nEvents.toString(), raw: (m) => live[m].nEvents, higherIsBetter: true },
    { label: "Incremental Lift %", format: (m) => formatPct(live[m].incrementalLiftPct), raw: (m) => live[m].incrementalLiftPct, higherIsBetter: true },
    { label: "Mean Lift / Pair", format: (m) => live[m].meanLiftPerPair.toFixed(1), raw: (m) => live[m].meanLiftPerPair, higherIsBetter: true },
    { label: "ROI Multiple", format: (m) => formatMultiple(live[m].roiMultiple), raw: (m) => live[m].roiMultiple, higherIsBetter: true },
    { label: "Cost / Incremental Rx", format: (m) => formatCurrency(live[m].costPerIncrementalRx, 2), raw: (m) => live[m].costPerIncrementalRx, higherIsBetter: false },
    { label: "Business Value", format: (m) => formatCompactCurrency(live[m].estimatedBusinessValue), raw: (m) => live[m].estimatedBusinessValue, higherIsBetter: true },
    { label: "P-Value", format: (m) => live[m].pValueLabel },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Executive Summary"
        title={
          <>
            ROI Analysis <span className="text-on-surface-variant font-normal">— Executive Summary</span>
          </>
        }
        subtitle="Comparative evaluation of model efficacy against baseline spend, computed via matched difference-in-differences."
        actions={
          <>
            <Badge tone="primary" icon="verified">Verified Data</Badge>
            <Badge icon="calendar_today">{s.nEvents} Events Analyzed</Badge>
          </>
        }
      />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {methodOrder.map((m) => {
          const isRecommended = m === recommended;
          const active = m === method;
          return (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`text-left rounded-card p-6 relative overflow-hidden group transition-colors border ${
                isRecommended
                  ? "border-tertiary/30 bg-surface-container shadow-[inset_0_0_20px_rgba(233,195,73,0.05)]"
                  : "border-white/5 bg-surface-container hover:bg-surface-container-high"
              } ${active ? "ring-2 ring-primary/40" : ""}`}
            >
              <div
                className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl -mr-16 -mt-16 transition-colors ${
                  isRecommended ? "bg-tertiary/10 group-hover:bg-tertiary/20" : "bg-primary/5 group-hover:bg-primary/10"
                }`}
              />
              {isRecommended && (
                <div className="absolute top-4 right-4 bg-tertiary/20 text-tertiary font-label text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-tertiary/30">
                  Recommended
                </div>
              )}
              <div className="flex justify-between items-start mb-4 mt-1 relative z-10">
                <h2 className={`font-headline text-xl ${isRecommended ? "text-tertiary" : "text-on-surface-variant"}`}>
                  {methodLabels[m]}
                </h2>
                <Icon name={methodIcon[m]} className={isRecommended ? "text-tertiary" : "text-on-surface-variant"} />
              </div>
              <div className="flex items-baseline gap-3 mb-2 relative z-10">
                <span className="font-display text-4xl text-on-surface">{formatMultiple(live[m].roiMultiple)}</span>
                <span className="font-body text-on-surface-variant">Return</span>
              </div>
              <p className="font-label text-[11px] uppercase tracking-wider text-outline relative z-10">
                {live[m].nPairs.toLocaleString()} pairs · {formatPct(live[m].incrementalLiftPct)} lift
              </p>
            </button>
          );
        })}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 p-6">
          <CardHeader
            title="Cost-to-Impact Flow"
            subtitle={`${methodLabels[method]} · program spend vs prescription outcomes`}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <p className="font-label text-[10px] uppercase tracking-wider text-outline">Inputs</p>
              <div className="bg-surface-bright border border-white/10 p-3.5 rounded-lg flex justify-between items-center">
                <span className="font-label text-sm text-on-surface-variant">Program Spend</span>
                <span className="font-body text-on-surface font-semibold">{formatCompactCurrency(s.programSpendAllocated)}</span>
              </div>
              <div className="bg-surface-bright border border-white/10 p-3.5 rounded-lg flex justify-between items-center">
                <span className="font-label text-sm text-on-surface-variant">Pre-Period Treatment Rx</span>
                <span className="font-body text-on-surface font-semibold">{s.totalPreTreatmentRx.toLocaleString()}</span>
              </div>
              <div className="bg-surface-bright border border-white/10 p-3.5 rounded-lg flex justify-between items-center">
                <span className="font-label text-sm text-on-surface-variant">Pre-Period Control Rx</span>
                <span className="font-body text-on-surface font-semibold">{s.totalPreControlRx.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 justify-center">
              <p className="font-label text-[10px] uppercase tracking-wider text-outline">Outcomes</p>
              <div className="bg-primary/10 border border-primary/30 p-4 rounded-lg flex flex-col">
                <span className="font-label text-sm text-primary mb-1">Post-Period Treatment Rx</span>
                <span className="font-headline text-xl text-on-surface">{s.totalPostTreatmentRx.toLocaleString()}</span>
              </div>
              <div className="bg-tertiary/10 border border-tertiary/30 p-4 rounded-lg flex flex-col">
                <span className="font-label text-sm text-tertiary mb-1">Incremental Lift</span>
                <span className="font-headline text-xl text-on-surface">
                  +{s.totalIncrementalLift.toLocaleString()} Rx
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 flex flex-col gap-5">
          <div>
            <h3 className="font-headline text-lg text-on-surface mb-1">Flow Mechanics</h3>
            <p className="font-body text-sm text-on-surface-variant">
              Program economics translated into prescription-level outcomes for the {methodLabels[method]} cohort.
            </p>
          </div>
          <div className="border-l-2 border-primary pl-4 py-1">
            <div className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Estimated Business Value</div>
            <div className="font-body text-lg text-on-surface">{formatCompactCurrency(s.estimatedBusinessValue)}</div>
            <div className="font-label text-xs text-secondary mt-1">at {formatCurrency(valuePerRx, 2)} / incremental claim</div>
          </div>
          <div className="border-l-2 border-tertiary/50 pl-4 py-1">
            <div className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Model Recommendation</div>
            <div className="font-body text-on-surface">
              {recommended === method ? "Current selection is optimal" : `Switch to ${methodLabels[recommended]}`}
            </div>
            <div className="font-label text-xs text-tertiary mt-1">
              Est. ROI: {formatMultiple(live[recommended].roiMultiple)}
            </div>
          </div>
        </Card>
      </section>

      <Card className="overflow-hidden">
        <div className="px-6 py-5 border-b border-white/5">
          <h3 className="font-headline text-xl text-on-surface">Head-to-Head Comparison</h3>
        </div>
        <div className="w-full overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container/50">
              <tr>
                <th className="px-6 py-3 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">Metric</th>
                {methodOrder.map((m) => (
                  <th key={m} className="px-6 py-3 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                    {methodLabels[m]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((r) => {
                const winner =
                  r.raw && r.higherIsBetter !== undefined
                    ? r.raw("nnm") === r.raw("rule_based")
                      ? null
                      : r.higherIsBetter === (r.raw("nnm") > r.raw("rule_based"))
                        ? "nnm"
                        : "rule_based"
                    : null;
                return (
                  <tr key={r.label} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-3.5 text-on-surface font-medium">{r.label}</td>
                    {methodOrder.map((m) => (
                      <td key={m} className={`px-6 py-3.5 ${winner === m ? "text-primary font-semibold" : "text-on-surface-variant"}`}>
                        {r.format(m)}
                        {winner === m && <Icon name="trending_up" className="!text-sm ml-1 align-middle" />}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
