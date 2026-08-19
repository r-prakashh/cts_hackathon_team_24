import type { BalanceInfo, EventLookupRow, FeedbackData, Method, MethodSummary, OutlierEvent } from "./types";
import { methodLabels } from "./data";
import { formatCompactCurrency, formatCurrency, formatMultiple, formatPct, ordinal } from "./format";

/**
 * Deterministic, template-based "plain-English" summaries. These NEVER
 * invent, estimate, or override a figure — every number is interpolated
 * directly from the precomputed DiD/ROI output. This guarantees the same
 * non-negotiable constraint an LLM step would be asked to honor, without
 * requiring a backend or exposing an API key from a static client app.
 */
export function eventRoiSummary(e: EventLookupRow, method: Method): string {
  const methodSlug = method === "nnm" ? "nearest_neighbor" : "rule_based";
  return (
    `Event ${e.eventId} generated ${formatCurrency(e.incrementalValue)} in incremental value and ` +
    `${e.totalLift.toLocaleString()} incremental Rx across ${e.nPairs} matched HCPs using the ${methodSlug} method. ` +
    `With a total program spend of ${formatCurrency(e.programSpend)}, the event achieved a ${formatMultiple(e.roiMultiple)} ROI.\n` +
    `The recommendation for this program is to "${e.recommendation}," with a suggested future spend change of ${e.suggestedSpendChange}.`
  );
}

export function eventDiagnosticSummary(e: EventLookupRow, method: Method): string {
  const direction = e.peerDeltaPct >= 0 ? "above" : "below";
  const magnitude = Math.abs(e.peerDeltaPct).toFixed(1);
  const sizeNote =
    e.nPairs > e.peerAvgPairs * 1.15
      ? `a larger matched-pair volume (${e.nPairs} vs. a peer average of ${e.peerAvgPairs.toFixed(0)})`
      : e.nPairs < e.peerAvgPairs * 0.85
        ? `a smaller matched-pair volume (${e.nPairs} vs. a peer average of ${e.peerAvgPairs.toFixed(0)})`
        : `a matched-pair volume in line with its peer group (${e.nPairs} vs. ${e.peerAvgPairs.toFixed(0)})`;

  return (
    `${e.eventId} recorded a mean incremental lift of ${e.meanLiftPct.toFixed(1)}%, placing it in the ` +
    `${ordinal(e.percentile)} percentile (z=${e.zScore.toFixed(2)}) among ${methodLabels[method]} events.\n` +
    `Against its 8 nearest peer events by matched-pair volume, this event ran ${magnitude} points ${direction} the ` +
    `peer average of ${e.peerAvgLiftPct.toFixed(1)}%. It also shows ${sizeNote}.\n` +
    `This is an association observed in the matched-pair data, not a causal claim. Tier: ${e.diagnosticTier}. ${e.diagnosticNote}`
  );
}

export function overallSummary(s: MethodSummary, method: Method): string {
  return (
    `Using the ${methodLabels[method]} cohort, the program matched ${s.nPairs.toLocaleString()} HCP pairs across ` +
    `${s.nEvents} events, producing a mean incremental lift of ${formatPct(s.incrementalLiftPct)} (p ${s.pValueLabel}).\n` +
    `Estimated business value is ${formatCompactCurrency(s.estimatedBusinessValue)} against ${formatCompactCurrency(s.programSpendAllocated)} ` +
    `in program spend, for a ${formatMultiple(s.roiMultiple)} ROI.`
  );
}

export function methodComparisonSummary(nnm: MethodSummary, ruleBased: MethodSummary): string {
  const better = nnm.roiMultiple >= ruleBased.roiMultiple ? "Nearest Neighbor" : "Rule-Based Model";
  return (
    `Nearest Neighbor: ${formatMultiple(nnm.roiMultiple)} ROI on ${nnm.nPairs.toLocaleString()} pairs ` +
    `(${formatPct(nnm.incrementalLiftPct)} lift).\n` +
    `Rule-Based Model: ${formatMultiple(ruleBased.roiMultiple)} ROI on ${ruleBased.nPairs.toLocaleString()} pairs ` +
    `(${formatPct(ruleBased.incrementalLiftPct)} lift).\n` +
    `${better} shows the higher ROI in this dataset. Note Nearest Neighbor typically carries larger pre-period ` +
    `covariate imbalance — check Match Comparison before treating ROI alone as decisive.`
  );
}

export function bestWorstEventSummary(best: EventLookupRow, worst: EventLookupRow, metric: "best" | "worst"): string {
  const e = metric === "best" ? best : worst;
  return (
    `The ${metric}-performing event by ROI is ${e.eventId}: ${formatMultiple(e.roiMultiple)} ROI, ` +
    `${formatPct(e.meanLiftPct)} mean lift across ${e.nPairs} matched pairs ` +
    `(${ordinal(e.percentile)} percentile, ${e.diagnosticTier}).`
  );
}

export function balanceSummary(b: BalanceInfo, method: Method): string {
  const worst = [...b.rows].sort((a, c) => c.stdBiasPct - a.stdBiasPct)[0];
  return (
    `${methodLabels[method]} matched ${b.matchedPairs.toLocaleString()} pairs across ${b.matchedEvents} events, ` +
    `with a quality score of ${b.qualityScore}/100 (based on pre-period covariate balance).\n` +
    `The largest imbalance is on "${worst.covariate}" at ${worst.stdBiasPct}% standardized bias (${worst.status}).`
  );
}

export function outlierSummary(outliers: OutlierEvent[], method: Method): string {
  if (!outliers.length) return `No statistically notable outlier events were found for ${methodLabels[method]}.`;
  const lines = outliers
    .slice(0, 3)
    .map((o) => `${o.eventId}: ${formatPct(o.meanLiftPct)} lift (z=${o.zScore}, ${o.direction})`)
    .join("; ");
  return `Top outlier events for ${methodLabels[method]} by |z-score|: ${lines}.`;
}

export function feedbackSummary(fb: FeedbackData | undefined, method: Method): string {
  if (!fb) return `No feedback data is available for ${methodLabels[method]}.`;
  const top = fb.sentimentBreakdown[0];
  return (
    `${fb.isSimulated ? "[Simulated data] " : ""}Average HCP satisfaction rating is ${fb.avgRating.toFixed(1)}/5 across ` +
    `${fb.nResponses.toLocaleString()} responses (${fb.responseRatePct.toFixed(0)}% response rate). ` +
    `Sentiment skews ${top.sentiment} (${top.pct.toFixed(0)}%). Top theme: "${fb.topThemes[0]?.theme}."`
  );
}

export const HELP_MESSAGE =
  `I can answer questions grounded in this dashboard's precomputed data — no figures are invented. Try things like:\n` +
  `• "What's the ROI for EVT-0047?"\n` +
  `• "Why did EVT-0028 underperform?"\n` +
  `• "Which event had the best ROI?"\n` +
  `• "Is Nearest Neighbor better than Rule-Based?"\n` +
  `• "How balanced is the matching?"\n` +
  `• "Any outlier events?"\n` +
  `• "What's HCP feedback like?"\n` +
  `• "What's the overall ROI?"`;
