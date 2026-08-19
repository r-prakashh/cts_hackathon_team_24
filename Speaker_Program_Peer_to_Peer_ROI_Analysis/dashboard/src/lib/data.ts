import summariesJson from "../data/summaries.json";
import balanceJson from "../data/balance.json";
import histogramsJson from "../data/histograms.json";
import eventTrendsJson from "../data/eventTrends.json";
import scatterJson from "../data/scatter.json";
import outliersJson from "../data/outliers.json";
import topEventsJson from "../data/topEvents.json";
import eventLookupJson from "../data/eventLookup.json";
import segmentsJson from "../data/segments.json";
import feedbackJson from "../data/feedback.json";
import type {
  BalanceInfo,
  ByMethod,
  EventLookupRow,
  EventTrendPoint,
  FeedbackData,
  HistogramBin,
  MethodSummary,
  OutlierEvent,
  ScatterPoint,
  Segments,
  TopEvent,
} from "./types";

export const summaries = summariesJson as unknown as ByMethod<MethodSummary>;
export const balance = balanceJson as unknown as ByMethod<BalanceInfo>;
export const histograms = histogramsJson as unknown as ByMethod<HistogramBin[]>;
export const eventTrends = eventTrendsJson as unknown as ByMethod<EventTrendPoint[]>;
export const scatter = scatterJson as unknown as ByMethod<ScatterPoint[]>;
export const outliers = outliersJson as unknown as ByMethod<OutlierEvent[]>;
export const topEvents = topEventsJson as unknown as ByMethod<TopEvent[]>;
export const eventLookup = eventLookupJson as unknown as ByMethod<EventLookupRow[]>;
export const segments = segmentsJson as unknown as ByMethod<Segments>;
export const feedback = feedbackJson as unknown as ByMethod<FeedbackData>;

export const methodLabels: Record<string, string> = {
  rule_based: "Rule-Based Model",
  nnm: "Nearest Neighbor",
};
