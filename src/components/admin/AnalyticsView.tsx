import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { STATUS_OPTIONS, type ContactSubmission } from "@/lib/firestore";
import { cn } from "@/lib/utils";

interface AnalyticsViewProps {
  submissions: ContactSubmission[];
}

type RangeFilter = "7d" | "30d" | "90d" | "all";

const RANGE_OPTIONS: { value: RangeFilter; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "all", label: "All time" },
];

function getWeekStart(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  return copy;
}

export function AnalyticsView({ submissions }: AnalyticsViewProps) {
  const [range, setRange] = useState<RangeFilter>("30d");

  const filtered = useMemo(() => {
    if (range === "all") return submissions;
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return submissions.filter((s) => s.createdAt && s.createdAt.getTime() >= cutoff);
  }, [submissions, range]);

  const total = filtered.length;
  const newCount = filtered.filter((s) => s.status === "new").length;
  const convertedCount = filtered.filter((s) => s.status === "converted").length;
  const conversionRate =
    total > 0 ? `${((convertedCount / total) * 100).toFixed(1)}%` : "0.0%";

  const { dailyRows, weeklyRows, monthlyRows } = useMemo(() => {
    const dated = filtered.filter((s) => s.createdAt !== null);

    const dayMap = new Map<string, { label: string; count: number; sort: number }>();
    const weekMap = new Map<string, { label: string; count: number; sort: number }>();
    const monthMap = new Map<string, { label: string; count: number; sort: number }>();

    for (const sub of dated) {
      const d = sub.createdAt!;

      const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const dayEntry = dayMap.get(dayKey);
      if (dayEntry) {
        dayEntry.count += 1;
      } else {
        dayMap.set(dayKey, {
          label: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          count: 1,
          sort: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
        });
      }

      const wkStart = getWeekStart(d);
      const weekKey = `${wkStart.getFullYear()}-${wkStart.getMonth()}-${wkStart.getDate()}`;
      const weekEntry = weekMap.get(weekKey);
      if (weekEntry) {
        weekEntry.count += 1;
      } else {
        weekMap.set(weekKey, {
          label: `Week of ${wkStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
          count: 1,
          sort: wkStart.getTime(),
        });
      }

      const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
      const monthEntry = monthMap.get(monthKey);
      if (monthEntry) {
        monthEntry.count += 1;
      } else {
        monthMap.set(monthKey, {
          label: d.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          count: 1,
          sort: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
        });
      }
    }

    return {
      dailyRows: Array.from(dayMap.values())
        .sort((a, b) => b.sort - a.sort)
        .slice(0, 7),
      weeklyRows: Array.from(weekMap.values())
        .sort((a, b) => b.sort - a.sort)
        .slice(0, 6),
      monthlyRows: Array.from(monthMap.values())
        .sort((a, b) => b.sort - a.sort)
        .slice(0, 6),
    };
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Date Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#08172E]">
            Submission Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Calculated directly from Firestore <code>contactSubmissions</code>
          </p>
        </div>
        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                range === opt.value
                  ? "bg-[#08172E] text-white"
                  : "text-slate-600 hover:bg-slate-100",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader className="p-5">
            <span className="text-xs font-medium text-slate-500">
              Total Submissions
            </span>
            <div className="mt-2 font-display text-2xl font-bold text-[#08172E]">
              {total}
            </div>
          </CardHeader>
        </Card>
        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader className="p-5">
            <span className="text-xs font-medium text-slate-500">
              New Submissions
            </span>
            <div className="mt-2 font-display text-2xl font-bold text-[#08172E]">
              {newCount}
            </div>
          </CardHeader>
        </Card>
        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader className="p-5">
            <span className="text-xs font-medium text-slate-500">
              Converted Submissions
            </span>
            <div className="mt-2 font-display text-2xl font-bold text-emerald-700">
              {convertedCount}
            </div>
          </CardHeader>
        </Card>
        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader className="p-5">
            <span className="text-xs font-medium text-slate-500">
              Conversion Rate
            </span>
            <div className="mt-2 font-display text-2xl font-bold text-[#B48327]">
              {conversionRate}
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Period Breakdowns */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Daily Submissions
            </CardTitle>
            <CardDescription>Recent active days</CardDescription>
          </CardHeader>
          <CardContent>
            {dailyRows.length === 0 ? (
              <p className="text-xs text-slate-500">
                No submissions in this period.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {dailyRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-slate-600">{row.label}</span>
                    <span className="font-semibold text-[#08172E]">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Weekly Submissions
            </CardTitle>
            <CardDescription>Grouped by week</CardDescription>
          </CardHeader>
          <CardContent>
            {weeklyRows.length === 0 ? (
              <p className="text-xs text-slate-500">
                No submissions in this period.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {weeklyRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-slate-600">{row.label}</span>
                    <span className="font-semibold text-[#08172E]">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Monthly Submissions
            </CardTitle>
            <CardDescription>Grouped by month</CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyRows.length === 0 ? (
              <p className="text-xs text-slate-500">
                No submissions in this period.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {monthlyRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-slate-600">{row.label}</span>
                    <span className="font-semibold text-[#08172E]">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-display text-base font-bold text-[#08172E]">
            Status Distribution
          </CardTitle>
          <CardDescription>
            Share of submissions across workflow stages
          </CardDescription>
        </CardHeader>
        <CardContent>
          {total === 0 ? (
            <p className="text-sm text-slate-500">
              No submissions found for the selected time range.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {STATUS_OPTIONS.map((opt) => {
                const count = filtered.filter(
                  (s) => s.status === opt.value,
                ).length;
                const pct = ((count / total) * 100).toFixed(0);
                return (
                  <div
                    key={opt.value}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                        opt.badgeClass,
                      )}
                    >
                      {opt.label}
                    </span>
                    <div className="mt-3 font-display text-2xl font-bold text-[#08172E]">
                      {count}
                    </div>
                    <div className="text-xs text-slate-500">{pct}% of total</div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

