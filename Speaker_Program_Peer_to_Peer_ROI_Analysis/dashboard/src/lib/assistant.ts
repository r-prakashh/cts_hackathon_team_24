import type { Method } from "./types";
import { summaries, balance, eventLookup, outliers, feedback } from "./data";
import { recomputeSummary, recomputeEventRows } from "./recompute";
import { DEFAULT_VALUE_PER_RX } from "../context/ValueAssumptionContext";
import {
  eventRoiSummary,
  eventDiagnosticSummary,
  overallSummary,
  methodComparisonSummary,
  bestWorstEventSummary,
  balanceSummary,
  outlierSummary,
  feedbackSummary,
  HELP_MESSAGE,
} from "./summaryTemplates";

function extractEventId(query: string): string | null {
  const match = query.match(/evt[\s-]?0*(\d{1,4})/i) || query.match(/\bevent\s+0*(\d{1,4})\b/i);
  if (!match) return null;
  const num = match[1].padStart(4, "0");
  return `EVT-${num}`;
}

const DIAGNOSTIC_KEYWORDS = /why|underperform|outperform|diagnos|driver|comparable|peer|explain/i;
const BEST_KEYWORDS = /\bbest\b|top.?perform|highest.?roi/i;
const WORST_KEYWORDS = /\bworst\b|bottom.?perform|lowest.?roi|underperform(ing)?\s+event/i;
const COMPARE_KEYWORDS = /\bvs\.?\b|compare|which method|better method|nearest neighbor.*rule|rule.*nearest neighbor/i;
const BALANCE_KEYWORDS = /balance|covariate|quality score|match quality/i;
const OUTLIER_KEYWORDS = /outlier|unusual|anomal/i;
const FEEDBACK_KEYWORDS = /feedback|satisfaction|rating|sentiment/i;
const OVERALL_KEYWORDS = /overall|total roi|summary|how (much|is) (the )?roi|program performance/i;

export interface AssistantAnswer {
  text: string;
  matchedIntent: string;
}

export function answerQuestion(query: string, method: Method, valuePerRx: number = DEFAULT_VALUE_PER_RX): AssistantAnswer {
  const q = query.trim();
  if (!q) return { text: HELP_MESSAGE, matchedIntent: "help" };

  const liveEvents = recomputeEventRows(eventLookup[method], valuePerRx);

  const eventId = extractEventId(q);
  if (eventId) {
    const row = liveEvents.find((e) => e.eventId === eventId);
    if (!row) {
      return {
        text: `I don't see ${eventId} in the ${method === "nnm" ? "Nearest Neighbor" : "Rule-Based"} dataset. Double-check the ID, or switch matching method in the sidebar.`,
        matchedIntent: "event-not-found",
      };
    }
    if (DIAGNOSTIC_KEYWORDS.test(q)) {
      return { text: eventDiagnosticSummary(row, method), matchedIntent: "diagnostic" };
    }
    return { text: eventRoiSummary(row, method), matchedIntent: "event-lookup" };
  }

  if (BEST_KEYWORDS.test(q) || WORST_KEYWORDS.test(q)) {
    const sorted = [...liveEvents].sort((a, b) => b.roiMultiple - a.roiMultiple);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    return {
      text: bestWorstEventSummary(best, worst, WORST_KEYWORDS.test(q) ? "worst" : "best"),
      matchedIntent: "best-worst",
    };
  }

  if (COMPARE_KEYWORDS.test(q)) {
    return {
      text: methodComparisonSummary(recomputeSummary(summaries.nnm, valuePerRx), recomputeSummary(summaries.rule_based, valuePerRx)),
      matchedIntent: "compare-methods",
    };
  }

  if (BALANCE_KEYWORDS.test(q)) {
    return { text: balanceSummary(balance[method], method), matchedIntent: "balance" };
  }

  if (OUTLIER_KEYWORDS.test(q)) {
    return { text: outlierSummary(outliers[method], method), matchedIntent: "outliers" };
  }

  if (FEEDBACK_KEYWORDS.test(q)) {
    return { text: feedbackSummary(feedback[method], method), matchedIntent: "feedback" };
  }

  if (OVERALL_KEYWORDS.test(q) || /\broi\b/i.test(q)) {
    return { text: overallSummary(recomputeSummary(summaries[method], valuePerRx), method), matchedIntent: "overall" };
  }

  return {
    text: `I couldn't match that to something I can compute from this dashboard's data. ${HELP_MESSAGE}`,
    matchedIntent: "fallback",
  };
}

export const STARTER_QUESTIONS = [
  "What's the overall ROI?",
  "Which event had the best ROI?",
  "Any outlier events?",
  "Is Nearest Neighbor better than Rule-Based?",
  "How balanced is the matching?",
];
