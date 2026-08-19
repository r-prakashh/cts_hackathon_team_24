import type { Method } from "./types";
import { summaries, balance, methodLabels } from "./data";
import { recomputeSummary } from "./recompute";
import { DEFAULT_VALUE_PER_RX } from "../context/ValueAssumptionContext";

export function exportSummaryCsv(method: Method, valuePerRx: number = DEFAULT_VALUE_PER_RX) {
  const s = recomputeSummary(summaries[method], valuePerRx);
  const b = balance[method];
  const lines: string[] = [];
  lines.push("PharmaROI Insight — ROI Summary Export");
  lines.push(`Method,${methodLabels[method]}`);
  lines.push(`Value per Incremental Rx Claim (assumption),${valuePerRx}`);
  lines.push("");
  lines.push("Metric,Value");
  lines.push(`Matched Pairs,${s.nPairs}`);
  lines.push(`Matched Events,${s.nEvents}`);
  lines.push(`Incremental Lift (Rx),${s.totalIncrementalLift}`);
  lines.push(`Incremental Lift %,${s.incrementalLiftPct.toFixed(2)}`);
  lines.push(`Mean Lift per Pair,${s.meanLiftPerPair.toFixed(2)}`);
  lines.push(`P-Value,${s.pValue}`);
  lines.push(`Statistically Significant,${s.significant}`);
  lines.push(`Estimated Business Value,${s.estimatedBusinessValue}`);
  lines.push(`Program Spend Allocated,${s.programSpendAllocated.toFixed(2)}`);
  lines.push(`ROI %,${s.roiPct.toFixed(2)}`);
  lines.push(`ROI Multiple,${s.roiMultiple.toFixed(2)}`);
  lines.push(`Cost per Incremental Rx,${s.costPerIncrementalRx.toFixed(2)}`);
  lines.push("");
  lines.push("Covariate Balance,Test Mean,Control Mean,Std Bias %,Status");
  b.rows.forEach((r) => {
    lines.push(`${r.covariate},${r.testMean},${r.controlMean},${r.stdBiasPct},${r.status}`);
  });

  const csv = lines.join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pharmaroi-${method}-summary.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
