"""
Precompute compact JSON aggregates from the raw DiD/ROI CSVs so the React
dashboard can render instantly from static JSON instead of parsing ~2MB of
CSV client-side.

Run: python scripts/precompute.py
Reads from ../../ (project root), writes to ../src/data/*.json
"""
import json
import math
from pathlib import Path

import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parents[1] / "src" / "data"
OUT.mkdir(parents=True, exist_ok=True)

HCP_FILE = ROOT / "hcp-final.csv"
VALUE_PER_RX_CLAIM = 150  # matches value_per_rx_claim in did_roi_summary_*.csv
RNG_SEED = 42

METHOD_FILES = {
    "rule_based": {
        "results": ROOT / "did_results_rule_based.csv",
        "summary": ROOT / "did_roi_summary_rule_based.csv",
        "label": "Rule-Based Model",
    },
    "nnm": {
        "results": ROOT / "did_results_nnm.csv",
        "summary": ROOT / "did_roi_summary_nnm.csv",
        "label": "Nearest Neighbor",
    },
}


def clean(obj):
    """Recursively replace NaN/Inf with None so json.dumps doesn't emit NaN."""
    if isinstance(obj, float):
        if math.isnan(obj) or math.isinf(obj):
            return None
        # Preserve very small magnitudes (e.g. p-values like 1e-56) instead of
        # collapsing them to 0 with a flat 6-decimal round.
        if 0 < abs(obj) < 1e-4:
            return obj
        return round(obj, 6)
    if isinstance(obj, dict):
        return {k: clean(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [clean(v) for v in obj]
    if isinstance(obj, (np.floating,)):
        return clean(float(obj))
    if isinstance(obj, (np.integer,)):
        return int(obj)
    return obj


def p_value_label(p: float) -> str:
    if p < 0.0001:
        return "< 0.0001"
    if p < 0.001:
        return "< 0.001"
    return f"{p:.3f}"


def bias_status(pct: float) -> str:
    if pct < 10:
        return "Balanced"
    if pct < 25:
        return "Marginal"
    return "Imbalanced"


def event_sort_key(eid: str) -> int:
    return int(eid.split("-")[1])


def spend_recommendation(roi_multiple: float) -> tuple[str, str]:
    """Fixed business thresholds — no ML/LLM involved in this decision."""
    if roi_multiple >= 5:
        return "Increase", "+50%"
    if roi_multiple >= 2:
        return "Maintain", "+0%"
    return "Decrease", "-25%"


def diagnostic_tier(percentile: float) -> tuple[str, str]:
    if percentile >= 75:
        return "Top Quartile", "Replicate — investigate and scale the elements that made this program work."
    if percentile <= 25:
        return "Bottom Quartile", "Review — examine format, targeting, and execution before further investment."
    return "Mid-Range", "Monitor — performance is in line with the program average; no urgent action indicated."


hcp = pd.read_csv(HCP_FILE) if HCP_FILE.exists() else None

summaries = {}
balance = {}
histograms = {}
event_trends = {}
scatter = {}
outliers = {}
top_events = {}
event_lookup = {}
segments = {}
feedback = {}

for method, files in METHOD_FILES.items():
    df = pd.read_csv(files["results"])
    summ = pd.read_csv(files["summary"])
    row = summ[summ["sample"] == "all_pairs"].iloc[0]

    # ---- Summary card metrics -------------------------------------------------
    roi_multiple = 1 + row["roi_pct"] / 100
    summaries[method] = {
        "label": files["label"],
        "nPairs": int(row["n_pairs"]),
        "nEvents": int(row["n_events"]),
        "totalIncrementalLift": float(row["total_incremental_lift"]),
        "incrementalLiftPct": float(row["incremental_lift_pct"]),
        "meanLiftPerPair": float(row["mean_lift_per_pair"]),
        "pValue": float(row["p_value"]),
        "pValueLabel": p_value_label(float(row["p_value"])),
        "significant": bool(row["significant_05"]),
        "estimatedBusinessValue": float(row["estimated_business_value"]),
        "programSpendAllocated": float(row["program_spend_allocated"]),
        "roiPct": float(row["roi_pct"]),
        "roiMultiple": roi_multiple,
        "liftCiLowPct": float(row["lift_ci_low_pct"]),
        "liftCiHighPct": float(row["lift_ci_high_pct"]),
        "costPerIncrementalRx": float(row["program_spend_allocated"] / row["total_incremental_lift"]),
        "totalPreTreatmentRx": float(row["total_pre_treatment_rx"]),
        "totalPostTreatmentRx": float(row["total_post_treatment_rx"]),
        "totalPreControlRx": float(row["total_pre_control_rx"]),
        "totalPostControlRx": float(row["total_post_control_rx"]),
    }

    # ---- Covariate balance (pre-period Rx volume, test vs control) -----------
    test_mean = df["pre_treatment_rx"].mean()
    control_mean = df["pre_control_rx"].mean()
    pooled_std = np.sqrt((df["pre_treatment_rx"].var() + df["pre_control_rx"].var()) / 2)
    std_bias = abs(test_mean - control_mean) / pooled_std * 100 if pooled_std else 0

    post_test_mean = df["post_treatment_rx"].mean()
    post_control_mean = df["post_control_rx"].mean()

    n_pairs = len(df)
    n_events = df["event_id"].nunique()
    lift_std = df["incremental_lift_pct"].std()

    post_std_bias = float(abs(post_test_mean - post_control_mean) / pooled_std * 100) if pooled_std else 0
    balance[method] = {
        "rows": [
            {
                "covariate": "Pre-Period Rx Volume",
                "testMean": round(float(test_mean), 1),
                "controlMean": round(float(control_mean), 1),
                "stdBiasPct": round(float(std_bias), 1),
                "status": bias_status(std_bias),
            },
            {
                "covariate": "Post-Period Rx Volume",
                "testMean": round(float(post_test_mean), 1),
                "controlMean": round(float(post_control_mean), 1),
                "stdBiasPct": round(post_std_bias, 1),
                "status": bias_status(post_std_bias),
            },
            {
                "covariate": "Matched Pairs / Event (avg)",
                "testMean": round(n_pairs / n_events, 1),
                "controlMean": round(n_pairs / n_events, 1),
                "stdBiasPct": 0.0,
                "status": "Balanced",
            },
        ],
        "matchedEvents": n_events,
        "matchedPairs": n_pairs,
        "qualityScore": round(float(100 - min(std_bias, 100)), 1),
        "liftStdPct": round(float(lift_std), 1) if not math.isnan(lift_std) else 0,
    }

    # ---- Histogram of incremental_lift_pct (winsorized for readable bins) ----
    vals = df["incremental_lift_pct"].clip(-100, 200)
    counts, edges = np.histogram(vals, bins=18)
    histograms[method] = [
        {"bin": f"{edges[i]:.0f}", "binEnd": f"{edges[i+1]:.0f}", "count": int(counts[i])}
        for i in range(len(counts))
    ]

    # ---- Event-level trend (ordered by event sequence) -----------------------
    ev = (
        df.groupby("event_id")
        .agg(
            nPairs=("event_id", "count"),
            meanLiftPct=("incremental_lift_pct", "mean"),
            totalLift=("incremental_lift", "sum"),
            meanPreRx=("pre_treatment_rx", "mean"),
        )
        .reset_index()
    )
    ev = ev.sort_values("event_id", key=lambda s: s.map(event_sort_key))
    # Downsample to ~40 points for a clean trend line across the sequence
    step = max(1, len(ev) // 40)
    ev_sampled = ev.iloc[::step].copy()
    event_trends[method] = [
        {
            "eventId": r.event_id,
            "seq": event_sort_key(r.event_id),
            "nPairs": int(r.nPairs),
            "meanLiftPct": round(float(r.meanLiftPct), 2),
            "totalLift": round(float(r.totalLift), 1),
        }
        for r in ev_sampled.itertuples()
    ]

    # ---- Scatter sample: pre-period volume (frequency) vs lift % (impact) ----
    samp = df.sample(n=min(350, len(df)), random_state=42)
    scatter[method] = [
        {
            "x": round(float(r.pre_treatment_rx), 1),
            "y": round(float(r.incremental_lift_pct), 2),
            "eventId": r.event_id,
        }
        for r in samp.itertuples()
    ]

    # ---- Outlier events: top |z-score| on mean event lift % ------------------
    mu, sigma = ev["meanLiftPct"].mean(), ev["meanLiftPct"].std()
    ev["z"] = (ev["meanLiftPct"] - mu) / sigma if sigma else 0
    out = ev.reindex(ev["z"].abs().sort_values(ascending=False).index).head(5)
    outliers[method] = [
        {
            "eventId": r.event_id,
            "meanLiftPct": round(float(r.meanLiftPct), 1),
            "nPairs": int(r.nPairs),
            "zScore": round(float(r.z), 2),
            "direction": "positive" if r.z > 0 else "negative",
        }
        for r in out.itertuples()
    ]

    # ---- Top performing events by total lift ----------------------------------
    top = ev.sort_values("totalLift", ascending=False).head(6)
    top_events[method] = [
        {
            "eventId": r.event_id,
            "totalLift": round(float(r.totalLift), 1),
            "meanLiftPct": round(float(r.meanLiftPct), 1),
            "nPairs": int(r.nPairs),
        }
        for r in top.itertuples()
    ]

    # ---- Full per-event lookup: financials, recommendation, diagnostics ------
    total_pairs_method = summaries[method]["nPairs"]
    total_spend_method = summaries[method]["programSpendAllocated"]
    ev = ev.reset_index(drop=True)
    ev["percentile"] = ev["meanLiftPct"].rank(pct=True) * 100
    pair_arr = ev["nPairs"].to_numpy()
    lift_arr = ev["meanLiftPct"].to_numpy()

    lookup_rows = []
    for i, r in enumerate(ev.itertuples()):
        spend = total_spend_method * (r.nPairs / total_pairs_method)
        value = r.totalLift * VALUE_PER_RX_CLAIM
        roi = value / spend if spend else 0
        rec, change = spend_recommendation(roi)
        tier, tier_note = diagnostic_tier(float(r.percentile))

        # Peer group: 8 nearest events by matched-pair volume (excludes self)
        dist = np.abs(pair_arr - r.nPairs)
        dist[i] = np.iinfo(np.int64).max if dist.dtype.kind in "iu" else np.inf
        peer_idx = np.argsort(dist)[:8]
        peer_avg_lift = float(lift_arr[peer_idx].mean())
        peer_avg_pairs = float(pair_arr[peer_idx].mean())

        lookup_rows.append(
            {
                "eventId": r.event_id,
                "seq": event_sort_key(r.event_id),
                "nPairs": int(r.nPairs),
                "meanLiftPct": round(float(r.meanLiftPct), 2),
                "totalLift": round(float(r.totalLift), 1),
                "incrementalValue": round(float(value), 2),
                "programSpend": round(float(spend), 2),
                "roiMultiple": round(float(roi), 2),
                "recommendation": rec,
                "suggestedSpendChange": change,
                "zScore": round(float(r.z), 2),
                "percentile": round(float(r.percentile), 1),
                "diagnosticTier": tier,
                "diagnosticNote": tier_note,
                "peerAvgLiftPct": round(peer_avg_lift, 2),
                "peerAvgPairs": round(peer_avg_pairs, 1),
                "peerDeltaPct": round(float(r.meanLiftPct) - peer_avg_lift, 2),
            }
        )
    event_lookup[method] = lookup_rows

    # ---- Real specialty / region segments (joined from hcp-final.csv) --------
    if hcp is not None:
        merged = df.merge(
            hcp[["hcp_id", "specialty", "region"]],
            left_on="treatment_hcp_id",
            right_on="hcp_id",
            how="left",
        )

        def agg_segment(col: str):
            g = merged.groupby(col).agg(
                nPairs=(col, "count"),
                meanLiftPct=("incremental_lift_pct", "mean"),
                totalLift=("incremental_lift", "sum"),
            )
            return [
                {
                    "name": idx,
                    "nPairs": int(row.nPairs),
                    "meanLiftPct": round(float(row.meanLiftPct), 2),
                    "totalLift": round(float(row.totalLift), 1),
                }
                for idx, row in g.sort_values("totalLift", ascending=False).iterrows()
            ]

        segments[method] = {
            "bySpecialty": agg_segment("specialty"),
            "byRegion": agg_segment("region"),
        }

    # ---- Simulated feedback layer (clearly labeled — no real survey data) ----
    if hcp is not None:
        rng = np.random.default_rng(RNG_SEED)
        merged = df.merge(
            hcp[["hcp_id", "specialty", "region"]],
            left_on="treatment_hcp_id",
            right_on="hcp_id",
            how="left",
        )
        # Simulate a ~60% survey response rate
        responded = merged.sample(frac=0.6, random_state=RNG_SEED).copy()
        lift_z = (responded["incremental_lift_pct"] - responded["incremental_lift_pct"].mean()) / responded[
            "incremental_lift_pct"
        ].std()
        # Rating correlated with actual lift + noise, clipped to a 1-5 scale
        raw_rating = 3.4 + 0.35 * lift_z.fillna(0) + rng.normal(0, 0.6, len(responded))
        responded["rating"] = np.clip(raw_rating, 1, 5).round(1)
        # .astype(str) avoids a pandas Categorical-dtype .apply() pitfall where the
        # function is invoked once per unique category (not per row) and broadcast
        # back — which silently made every row in a sentiment bucket share one theme.
        responded["sentiment"] = pd.cut(
            responded["rating"], bins=[0, 2.5, 3.75, 5.01], labels=["Negative", "Neutral", "Positive"]
        ).astype(str)

        positive_themes = ["Clinically relevant content", "Engaging speaker", "Strong case studies", "Good Q&A depth"]
        negative_themes = ["Felt too promotional", "Limited Q&A time", "Content too introductory", "Venue/logistics issues"]
        neutral_themes = ["Standard format", "Adequate but unremarkable", "Would attend a follow-up"]

        def sample_theme(sentiment):
            if sentiment == "Positive":
                return rng.choice(positive_themes)
            if sentiment == "Negative":
                return rng.choice(negative_themes)
            return rng.choice(neutral_themes)

        responded["theme"] = responded["sentiment"].apply(sample_theme)

        def agg_feedback(col: str):
            g = responded.groupby(col).agg(nResponses=(col, "count"), avgRating=("rating", "mean"))
            out = []
            for idx, row in g.sort_values("avgRating", ascending=False).iterrows():
                out.append(
                    {"name": idx, "nResponses": int(row.nResponses), "avgRating": round(float(row.avgRating), 2)}
                )
            return out

        by_event = (
            responded.groupby("event_id")
            .agg(nResponses=("event_id", "count"), avgRating=("rating", "mean"), meanLiftPct=("incremental_lift_pct", "mean"))
            .reset_index()
        )
        by_event = by_event.sort_values("event_id", key=lambda s: s.map(event_sort_key))
        step = max(1, len(by_event) // 40)
        by_event_sampled = by_event.iloc[::step]

        theme_counts = responded["theme"].value_counts()
        sentiment_counts = responded["sentiment"].value_counts()

        feedback[method] = {
            "isSimulated": True,
            "note": "Ratings and themes are simulated for demonstration — event/specialty/region/HCP linkage is real (hcp-final.csv), no real survey data exists yet.",
            "nResponses": int(len(responded)),
            "responseRatePct": 60.0,
            "avgRating": round(float(responded["rating"].mean()), 2),
            "sentimentBreakdown": [
                {"sentiment": k, "count": int(v), "pct": round(float(v / len(responded) * 100), 1)}
                for k, v in sentiment_counts.items()
            ],
            "topThemes": [{"theme": k, "count": int(v)} for k, v in theme_counts.head(6).items()],
            "bySpecialty": agg_feedback("specialty"),
            "byRegion": agg_feedback("region"),
            "byEventTrend": [
                {
                    "eventId": r.event_id,
                    "seq": event_sort_key(r.event_id),
                    "avgRating": round(float(r.avgRating), 2),
                    "meanLiftPct": round(float(r.meanLiftPct), 2),
                    "nResponses": int(r.nResponses),
                }
                for r in by_event_sampled.itertuples()
            ],
        }

payload = {
    "summaries": summaries,
    "balance": balance,
    "histograms": histograms,
    "eventTrends": event_trends,
    "scatter": scatter,
    "outliers": outliers,
    "topEvents": top_events,
    "eventLookup": event_lookup,
    "segments": segments,
    "feedback": feedback,
    "meta": {
        "generatedNote": "Precomputed from did_results_*.csv, did_roi_summary_*.csv, and hcp-final.csv",
        "methods": list(METHOD_FILES.keys()),
        "valuePerRxClaim": VALUE_PER_RX_CLAIM,
        "hasHcpDirectory": hcp is not None,
    },
}

payload = clean(payload)

for key, value in payload.items():
    with open(OUT / f"{key}.json", "w", encoding="utf-8") as f:
        json.dump(value, f, indent=None, separators=(",", ":"))

print("Wrote:", ", ".join(f"{k}.json" for k in payload))
for k, v in payload.items():
    size = (OUT / f"{k}.json").stat().st_size
    print(f"  {k}.json: {size/1024:.1f} KB")
