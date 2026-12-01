import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquare,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getStatusMeta,
  STATUS_OPTIONS,
  type ContactSubmission,
} from "@/lib/firestore";
import { cn } from "@/lib/utils";

interface OverviewViewProps {
  submissions: ContactSubmission[];
  onViewAllSubmissions: () => void;
  onSelectSubmission: (submission: ContactSubmission) => void;
}

function formatShortDate(date: Date | null): string {
  if (!date) return "Pending";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function OverviewView({
  submissions,
  onViewAllSubmissions,
  onSelectSubmission,
}: OverviewViewProps) {
  const total = submissions.length;
  const counts = {
    new: submissions.filter((s) => s.status === "new").length,
    contacted: submissions.filter((s) => s.status === "contacted").length,
    in_progress: submissions.filter((s) => s.status === "in_progress").length,
    converted: submissions.filter((s) => s.status === "converted").length,
    lost: submissions.filter((s) => s.status === "lost").length,
  };

  const kpiCards = [
    { label: "Total Submissions", value: total, icon: Inbox },
    { label: "New Submissions", value: counts.new, icon: Sparkles },
    { label: "Contacted", value: counts.contacted, icon: MessageSquare },
    { label: "In Progress", value: counts.in_progress, icon: Clock },
    { label: "Converted", value: counts.converted, icon: CheckCircle2 },
    { label: "Lost", value: counts.lost, icon: XCircle },
  ];

  const recentSubmissions = submissions.slice(0, 5);

  // Build real Leads Over Time buckets from the latest 14 days that have submissions (or last 7 days window)
  const datedSubmissions = submissions.filter((s) => s.createdAt !== null);
  const dailyMap = new Map<string, { label: string; count: number; sortKey: number }>();

  for (const sub of datedSubmissions) {
    const d = sub.createdAt!;
    const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const existing = dailyMap.get(dayKey);
    if (existing) {
      existing.count += 1;
    } else {
      dailyMap.set(dayKey, {
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count: 1,
        sortKey: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
      });
    }
  }

  const dailyBuckets = Array.from(dailyMap.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .slice(-10);

  const maxDailyCount = Math.max(1, ...dailyBuckets.map((b) => b.count));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.label}
              className="border-slate-200/90 bg-white shadow-sm"
            >
              <CardHeader className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#B48327]" />
                </div>
                <div className="mt-2 font-display text-2xl font-bold text-[#08172E]">
                  {kpi.value}
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Leads Over Time */}
        <Card className="border-slate-200/90 bg-white shadow-sm lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Leads Over Time
            </CardTitle>
            <CardDescription>
              Daily submissions recorded in Cloud Firestore
            </CardDescription>
          </CardHeader>
          <CardContent>
            {dailyBuckets.length === 0 ? (
              <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
                No dated submissions in Firestore yet.
              </div>
            ) : (
              <div className="flex h-52 items-end gap-3 pt-4">
                {dailyBuckets.map((bucket) => {
                  const heightPercent = Math.max(
                    12,
                    Math.round((bucket.count / maxDailyCount) * 100),
                  );
                  return (
                    <div
                      key={bucket.label}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-xs font-semibold text-[#08172E]">
                        {bucket.count}
                      </span>
                      <div className="flex h-36 w-full max-w-[40px] items-end rounded-md bg-slate-100 p-1">
                        <div
                          className="w-full rounded bg-[#08172E] transition-all"
                          style={{ height: `${heightPercent}%` }}
                          title={`${bucket.label}: ${bucket.count}`}
                        />
                      </div>
                      <span className="truncate text-[11px] text-slate-500">
                        {bucket.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submissions by Status */}
        <Card className="border-slate-200/90 bg-white shadow-sm lg:col-span-5">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Submissions by Status
            </CardTitle>
            <CardDescription>
              Live pipeline breakdown across {total} total{" "}
              {total === 1 ? "lead" : "leads"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {total === 0 ? (
              <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
                No submissions to categorize yet.
              </div>
            ) : (
              <div className="space-y-4">
                {STATUS_OPTIONS.map((item) => {
                  const count = counts[item.value];
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={item.value} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="font-semibold text-[#08172E]">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0E264A] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Submissions */}
      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="font-display text-base font-bold text-[#08172E]">
              Recent Submissions
            </CardTitle>
            <CardDescription>
              Latest inquiries received through the contact form
            </CardDescription>
          </div>
          {recentSubmissions.length > 0 && (
            <button
              type="button"
              onClick={onViewAllSubmissions}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#08172E] hover:text-[#B48327]"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </CardHeader>

        <CardContent>
          {recentSubmissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center">
              <Inbox className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No contact submissions yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Submissions sent through the public Contact Us page will appear
                here automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSubmissions.map((sub) => {
                const statusMeta = getStatusMeta(sub.status);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSubmission(sub)}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 px-2 rounded-md"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#08172E]">
                          {sub.name || "Unnamed"}
                        </span>
                        {sub.company && (
                          <span className="truncate text-xs text-slate-500">
                            • {sub.company}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {sub.message || sub.phone || sub.email}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-xs text-slate-500 sm:inline">
                        {formatShortDate(sub.createdAt)}
                      </span>
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          statusMeta.badgeClass,
                        )}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

