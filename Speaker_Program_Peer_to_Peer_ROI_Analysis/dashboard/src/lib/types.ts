export type Method = "rule_based" | "nnm";

export interface MethodSummary {
  label: string;
  nPairs: number;
  nEvents: number;
  totalIncrementalLift: number;
  incrementalLiftPct: number;
  meanLiftPerPair: number;
  pValue: number;
  pValueLabel: string;
  significant: boolean;
  estimatedBusinessValue: number;
  programSpendAllocated: number;
  roiPct: number;
  roiMultiple: number;
  liftCiLowPct: number;
  liftCiHighPct: number;
  costPerIncrementalRx: number;
  totalPreTreatmentRx: number;
  totalPostTreatmentRx: number;
  totalPreControlRx: number;
  totalPostControlRx: number;
}

export interface BalanceRow {
  covariate: string;
  testMean: number;
  controlMean: number;
  stdBiasPct: number;
  status: "Balanced" | "Marginal" | "Imbalanced";
}

export interface BalanceInfo {
  rows: BalanceRow[];
  matchedEvents: number;
  matchedPairs: number;
  qualityScore: number;
  liftStdPct: number;
}

export interface HistogramBin {
  bin: string;
  binEnd: string;
  count: number;
}

export interface EventTrendPoint {
  eventId: string;
  seq: number;
  nPairs: number;
  meanLiftPct: number;
  totalLift: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  eventId: string;
}

export interface OutlierEvent {
  eventId: string;
  meanLiftPct: number;
  nPairs: number;
  zScore: number;
  direction: "positive" | "negative";
}

export interface TopEvent {
  eventId: string;
  totalLift: number;
  meanLiftPct: number;
  nPairs: number;
}

export interface EventLookupRow {
  eventId: string;
  seq: number;
  nPairs: number;
  meanLiftPct: number;
  totalLift: number;
  incrementalValue: number;
  programSpend: number;
  roiMultiple: number;
  recommendation: "Increase" | "Maintain" | "Decrease";
  suggestedSpendChange: string;
  zScore: number;
  percentile: number;
  diagnosticTier: "Top Quartile" | "Bottom Quartile" | "Mid-Range";
  diagnosticNote: string;
  peerAvgLiftPct: number;
  peerAvgPairs: number;
  peerDeltaPct: number;
}

export interface SegmentRow {
  name: string;
  nPairs: number;
  meanLiftPct: number;
  totalLift: number;
}

export interface Segments {
  bySpecialty: SegmentRow[];
  byRegion: SegmentRow[];
}

export interface FeedbackSegmentRow {
  name: string;
  nResponses: number;
  avgRating: number;
}

export interface FeedbackEventTrendPoint {
  eventId: string;
  seq: number;
  avgRating: number;
  meanLiftPct: number;
  nResponses: number;
}

export interface FeedbackData {
  isSimulated: boolean;
  note: string;
  nResponses: number;
  responseRatePct: number;
  avgRating: number;
  sentimentBreakdown: { sentiment: string; count: number; pct: number }[];
  topThemes: { theme: string; count: number }[];
  bySpecialty: FeedbackSegmentRow[];
  byRegion: FeedbackSegmentRow[];
  byEventTrend: FeedbackEventTrendPoint[];
}

export type ByMethod<T> = Record<Method, T>;
