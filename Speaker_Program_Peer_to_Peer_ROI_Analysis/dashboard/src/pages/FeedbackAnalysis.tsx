import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Cell,
} from "recharts";
import { useMethod } from "../context/MethodContext";
import { feedback, methodLabels } from "../lib/data";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader } from "../components/Card";
import { Badge } from "../components/Badge";
import { Icon } from "../components/Icon";
import { ChartTooltip } from "../components/ChartTooltip";

const sentimentTone: Record<string, "primary" | "tertiary" | "error"> = {
  Positive: "primary",
  Neutral: "tertiary",
  Negative: "error",
};

export function FeedbackAnalysis() {
  const { method } = useMethod();
  const fb = feedback[method];

  if (!fb) {
    return (
      <Card className="p-10 text-center text-on-surface-variant">
        No feedback data available for {methodLabels[method]}.
      </Card>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={methodLabels[method]}
        title="Feedback Analysis"
        subtitle="HCP satisfaction ratings and themes, benchmarked against real Rx impact and ROI by event, specialty, and region."
      />

      {fb.isSimulated && (
        <div className="mb-6 flex items-start gap-3 rounded-card border border-tertiary/30 bg-tertiary/[0.06] p-4">
          <Icon name="science" className="!text-xl text-tertiary mt-0.5 shrink-0" />
          <div>
            <p className="font-label text-[11px] uppercase tracking-wider text-tertiary font-semibold mb-1">
              Simulated Ratings — Sample Data
            </p>
            <p className="text-sm text-on-surface-variant">{fb.note}</p>
          </div>
        </div>
      )}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-5" glass>
          <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Avg Rating</p>
          <p className="font-headline text-3xl text-tertiary">{fb.avgRating.toFixed(1)} / 5</p>
        </Card>
        <Card className="p-5" glass>
          <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Responses</p>
          <p className="font-headline text-3xl text-on-surface">{fb.nResponses.toLocaleString()}</p>
        </Card>
        <Card className="p-5" glass>
          <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Response Rate</p>
          <p className="font-headline text-3xl text-on-surface">{fb.responseRatePct.toFixed(0)}%</p>
        </Card>
        <Card className="p-5" glass>
          <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Sentiment</p>
          <div className="flex gap-1.5 mt-1 flex-wrap">
            {fb.sentimentBreakdown.map((s) => (
              <Badge key={s.sentiment} tone={sentimentTone[s.sentiment]}>
                {s.sentiment} {s.pct.toFixed(0)}%
              </Badge>
            ))}
          </div>
        </Card>
      </section>

      <Card className="p-6 mb-6">
        <CardHeader title="Rating vs. Rx Lift by Event" subtitle="Avg satisfaction rating alongside mean incremental lift %, in event sequence" />
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={fb.byEventTrend} margin={{ left: -10, right: 10, top: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
              <XAxis dataKey="eventId" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis yAxisId="rating" domain={[1, 5]} tick={{ fill: "var(--color-tertiary)", fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
              <YAxis yAxisId="lift" orientation="right" tick={{ fill: "var(--color-secondary)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} width={40} />
              <Tooltip
                content={
                  <ChartTooltip
                    formatter={(item) =>
                      item.dataKey === "avgRating"
                        ? `Avg rating: ${Number(item.value).toFixed(1)}`
                        : `Mean lift: ${Number(item.value).toFixed(1)}%`
                    }
                  />
                }
              />
              <Legend wrapperStyle={{ fontSize: 12, color: "var(--color-on-surface-variant)" }} />
              <Bar yAxisId="lift" dataKey="meanLiftPct" name="Mean Lift %" fill="var(--color-secondary)" fillOpacity={0.35} radius={[3, 3, 0, 0]} maxBarSize={14} />
              <Line yAxisId="rating" type="monotone" dataKey="avgRating" name="Avg Rating" stroke="var(--color-tertiary)" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6">
          <CardHeader title="Rating by Specialty" subtitle="Real specialty linkage via hcp-final.csv" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fb.bySpecialty} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--color-outline)", fontSize: 10 }} tickLine={false} axisLine={false} angle={-20} textAnchor="end" height={50} />
                <YAxis domain={[1, 5]} tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "var(--color-hover-overlay)" }} content={<ChartTooltip formatter={(item) => `Avg rating: ${Number(item.value).toFixed(2)}`} />} />
                <Bar dataKey="avgRating" radius={[4, 4, 0, 0]} fill="var(--color-primary)" maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <CardHeader title="Rating by Region" subtitle="Real region linkage via hcp-final.csv" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fb.byRegion} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-grid-line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis domain={[1, 5]} tick={{ fill: "var(--color-outline)", fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "var(--color-hover-overlay)" }} content={<ChartTooltip formatter={(item) => `Avg rating: ${Number(item.value).toFixed(2)}`} />} />
                <Bar dataKey="avgRating" radius={[4, 4, 0, 0]} maxBarSize={44}>
                  {fb.byRegion.map((_, i) => (
                    <Cell key={i} fill="var(--color-secondary)" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <CardHeader title="Top Feedback Themes" subtitle="Most frequent free-text themes across responses" />
        <div className="flex flex-wrap gap-2">
          {fb.topThemes.map((t) => (
            <span
              key={t.theme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-bright border border-white/10 text-sm text-on-surface"
            >
              {t.theme}
              <span className="font-label text-[10px] text-on-surface-variant bg-surface-container-high px-1.5 py-0.5 rounded-full">
                {t.count}
              </span>
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
