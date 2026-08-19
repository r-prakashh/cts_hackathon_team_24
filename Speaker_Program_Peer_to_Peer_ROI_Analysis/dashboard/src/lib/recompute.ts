import type { EventLookupRow, MethodSummary } from "./types";

/**
 * Mirrors spend_recommendation() in scripts/precompute.py exactly, so the
 * recommendation badge stays consistent with the engine's own thresholds
 * even when the value-per-Rx assumption is overridden client-side.
 */
export function spendRecommendation(roi: number): { recommendation: EventLookupRow["recommendation"]; suggestedSpendChange: string } {
  if (roi >= 5) return { recommendation: "Increase", suggestedSpendChange: "+50%" };
  if (roi >= 2) return { recommendation: "Maintain", suggestedSpendChange: "+0%" };
  return { recommendation: "Decrease", suggestedSpendChange: "-25%" };
}

/**
 * Re-derives every dollar-denominated field on a MethodSummary for a new
 * $/incremental-Rx assumption. programSpendAllocated, costPerIncrementalRx,
 * and all Rx-count/percentage/CI fields are independent of this assumption
 * and are passed through unchanged.
 */
export function recomputeSummary(s: MethodSummary, valuePerRx: number): MethodSummary {
  const estimatedBusinessValue = s.totalIncrementalLift * valuePerRx;
  const roiPct = ((estimatedBusinessValue - s.programSpendAllocated) / s.programSpendAllocated) * 100;
  const roiMultiple = estimatedBusinessValue / s.programSpendAllocated;
  return { ...s, estimatedBusinessValue, roiPct, roiMultiple };
}

/**
 * Re-derives the value-dependent fields on a single event row. programSpend
 * (allocated by matched-pair share, not by price) is left untouched.
 */
export function recomputeEventRow(e: EventLookupRow, valuePerRx: number): EventLookupRow {
  const incrementalValue = e.totalLift * valuePerRx;
  const roiMultiple = e.programSpend ? incrementalValue / e.programSpend : 0;
  const { recommendation, suggestedSpendChange } = spendRecommendation(roiMultiple);
  return { ...e, incrementalValue, roiMultiple, recommendation, suggestedSpendChange };
}

export function recomputeEventRows(rows: EventLookupRow[], valuePerRx: number): EventLookupRow[] {
  return rows.map((r) => recomputeEventRow(r, valuePerRx));
}
