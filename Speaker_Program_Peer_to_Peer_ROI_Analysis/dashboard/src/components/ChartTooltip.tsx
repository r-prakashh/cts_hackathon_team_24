interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  formatter?: (item: TooltipPayloadItem) => string;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-surface-bright border border-white/10 rounded-lg px-3 py-2 shadow-xl text-xs">
      {label !== undefined && <div className="text-on-surface-variant mb-1 font-label">{label}</div>}
      {payload.map((item, i) => (
        <div key={i} className="flex items-center gap-2 text-on-surface">
          <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
          <span>{formatter ? formatter(item) : `${item.name}: ${item.value}`}</span>
        </div>
      ))}
    </div>
  );
}
