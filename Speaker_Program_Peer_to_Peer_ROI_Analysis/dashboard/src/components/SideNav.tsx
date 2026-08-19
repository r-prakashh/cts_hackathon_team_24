import { useMethod } from "../context/MethodContext";
import { MAX_VALUE_PER_RX, MIN_VALUE_PER_RX, DEFAULT_VALUE_PER_RX, useValueAssumption } from "../context/ValueAssumptionContext";
import { Icon } from "./Icon";
import { summaries } from "../lib/data";
import { recomputeSummary } from "../lib/recompute";
import { exportSummaryCsv } from "../lib/export";
import { formatCurrency } from "../lib/format";
import type { Method } from "../lib/types";

const methodOptions: { value: Method; label: string; icon: string; description: string }[] = [
  { value: "nnm", label: "Nearest Neighbor", icon: "hub", description: "AI-matched, recommended" },
  { value: "rule_based", label: "Rule-Based", icon: "architecture", description: "Baseline matching" },
];

export function SideNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { method, setMethod } = useMethod();
  const { valuePerRx, setValuePerRx, resetValuePerRx } = useValueAssumption();
  const s = recomputeSummary(summaries[method], valuePerRx);
  const sliderPct = ((valuePerRx - MIN_VALUE_PER_RX) / (MAX_VALUE_PER_RX - MIN_VALUE_PER_RX)) * 100;

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className="fixed left-0 top-20 h-[calc(100vh-80px)] w-64 bg-surface-container-low border-r border-white/5 flex flex-col z-40 overflow-y-auto scrollbar-thin transition-transform duration-300 lg:!transform-none"
        style={{ transform: open ? "translateX(0)" : "translateX(-100%)" }}
      >
        <div className="px-6 pt-6 pb-4 border-b border-white/5">
          <h2 className="font-headline text-lg text-on-surface">Matching Method</h2>
          <p className="font-label text-[11px] tracking-wider uppercase text-on-surface-variant mt-1">
            Pharma Analytics Suite
          </p>
        </div>

        <div className="flex-1 flex flex-col gap-2 px-4 mt-4">
          {methodOptions.map((opt) => {
            const active = method === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setMethod(opt.value)}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all border ${
                  active
                    ? "bg-primary/10 border-primary/40 text-primary"
                    : "border-transparent text-on-surface-variant hover:bg-surface-bright hover:text-on-surface"
                }`}
              >
                <Icon name={opt.icon} className="!text-xl" />
                <span className="flex-1 min-w-0">
                  <span className="block font-label text-[13px] font-semibold">{opt.label}</span>
                  <span className="block text-[11px] text-on-surface-variant truncate">{opt.description}</span>
                </span>
                {active && <Icon name="check_circle" className="!text-lg text-primary" />}
              </button>
            );
          })}

          <div className="mt-6 rounded-lg border border-white/5 bg-surface-container p-4">
            <p className="font-label text-[10px] tracking-wider uppercase text-on-surface-variant mb-3">
              Active Dataset
            </p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Matched pairs</dt>
                <dd className="text-on-surface font-semibold">{s.nPairs.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Events</dt>
                <dd className="text-on-surface font-semibold">{s.nEvents}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">ROI multiple</dt>
                <dd className="text-tertiary font-semibold">{s.roiMultiple.toFixed(1)}x</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 rounded-lg border border-white/5 bg-surface-container p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-label text-[10px] tracking-wider uppercase text-on-surface-variant">
                Illustrative value assumption
              </p>
              {valuePerRx !== DEFAULT_VALUE_PER_RX && (
                <button
                  onClick={resetValuePerRx}
                  className="text-[10px] font-label uppercase tracking-wider text-primary hover:underline"
                  title="Reset to engine default"
                >
                  Reset
                </button>
              )}
            </div>

            <span className="inline-block bg-primary/15 text-primary font-label text-[11px] font-semibold px-2 py-1 rounded mb-3">
              $ per incremental Rx claim
            </span>

            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xs text-on-surface-variant">{formatCurrency(MIN_VALUE_PER_RX)}</span>
              <span className="text-lg font-headline text-error font-semibold">{formatCurrency(valuePerRx, 2)}</span>
            </div>
            <input
              type="range"
              min={MIN_VALUE_PER_RX}
              max={MAX_VALUE_PER_RX}
              step={0.5}
              value={valuePerRx}
              onChange={(e) => setValuePerRx(Number(e.target.value))}
              aria-label="Illustrative value per incremental Rx claim"
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-error"
              style={{
                background: `linear-gradient(to right, var(--color-error) ${sliderPct}%, var(--color-surface-container-high) ${sliderPct}%)`,
              }}
            />
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-on-surface-variant">&nbsp;</span>
              <span className="text-xs text-on-surface-variant">{formatCurrency(MAX_VALUE_PER_RX)}</span>
            </div>

            <p className="font-body text-xs text-on-surface-variant mt-3 leading-relaxed">
              Adjust to see how ROI scales — actual per-claim value varies by drug and payer mix. This is the only
              assumption in the ROI layer; the underlying prescription lift is unaffected. Engine default:{" "}
              {formatCurrency(DEFAULT_VALUE_PER_RX)}.
            </p>
          </div>
        </div>

        <div className="px-4 py-4 border-t border-white/5 flex flex-col gap-1">
          <button
            onClick={() => exportSummaryCsv(method, valuePerRx)}
            className="flex items-center gap-3 p-3 text-on-surface-variant hover:bg-surface-bright hover:text-primary rounded-lg transition-all w-full text-left"
          >
            <Icon name="download" className="!text-lg" />
            <span className="font-label text-[13px] font-semibold">Export Report</span>
          </button>
          <button
            disabled
            title="Coming soon"
            className="flex items-center gap-3 p-3 text-on-surface-variant/40 rounded-lg w-full text-left cursor-not-allowed"
          >
            <Icon name="inventory_2" className="!text-lg" />
            <span className="font-label text-[13px] font-semibold">Archive</span>
          </button>
        </div>
      </aside>
    </>
  );
}
