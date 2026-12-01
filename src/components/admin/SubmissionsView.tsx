import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Inbox,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  Upload,
  X,
} from "lucide-react";
import { ImportCsvModal } from "@/components/admin/ImportCsvModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getStatusMeta,
  STATUS_OPTIONS,
  updateSubmissionCrm,
  type ContactSubmission,
  type SubmissionStatus,
} from "@/lib/firestore";
import {
  filterSubmissions,
  paginateSubmissions,
  type DateFilter,
} from "@/lib/submissionFilters";
import { cn } from "@/lib/utils";
import { getPhoneActionLinks } from "@/lib/validation";

interface SubmissionsViewProps {
  submissions: ContactSubmission[];
  selectedSubmissionId: string | null;
  onSelectSubmissionId: (id: string | null) => void;
  onSubmissionUpdated: (
    id: string,
    updates: { status: SubmissionStatus; internalNotes: string; updatedAt: Date },
  ) => void;
  onImportComplete: () => Promise<void>;
  onToast: (type: "success" | "error", message: string) => void;
}

const PAGE_SIZE = 25;

function formatDisplayDate(date: Date | null): string {
  if (!date) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function getUpdateSuccessMessage(
  statusChanged: boolean,
  notesChanged: boolean,
): string {
  if (statusChanged && !notesChanged) return "Status updated successfully";
  if (notesChanged && !statusChanged) return "Notes saved successfully";
  return "Changes saved successfully";
}

export function SubmissionsView({
  submissions,
  selectedSubmissionId,
  onSelectSubmissionId,
  onSubmissionUpdated,
  onImportComplete,
  onToast,
}: SubmissionsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [page, setPage] = useState(1);
  const [importOpen, setImportOpen] = useState(false);

  const activeSubmission = useMemo(
    () => submissions.find((s) => s.id === selectedSubmissionId) ?? null,
    [submissions, selectedSubmissionId],
  );

  const [draftStatus, setDraftStatus] = useState<SubmissionStatus>("new");
  const [draftNotes, setDraftNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const phoneActions = useMemo(
    () =>
      activeSubmission ? getPhoneActionLinks(activeSubmission.phone) : null,
    [activeSubmission],
  );

  useEffect(() => {
    if (activeSubmission) {
      setDraftStatus(activeSubmission.status);
      setDraftNotes(activeSubmission.internalNotes);
      setSaveError(null);
      setCopiedPhone(false);
    }
  }, [activeSubmission]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedSubmissionId) {
        onSelectSubmissionId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSubmissionId, onSelectSubmissionId]);

  // Reset to page 1 whenever search or filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, dateFilter]);

  // Search and filter across the COMPLETE submissions dataset before paginating
  const filteredSubmissions = useMemo(
    () =>
      filterSubmissions(submissions, {
        searchQuery,
        statusFilter,
        dateFilter,
      }),
    [submissions, searchQuery, statusFilter, dateFilter],
  );

  const { pageItems, currentPage, totalPages } = useMemo(
    () => paginateSubmissions(filteredSubmissions, page, PAGE_SIZE),
    [filteredSubmissions, page],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    dateFilter !== "all";

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDateFilter("all");
    setPage(1);
  };

  const handleExportCsv = () => {
    const headers = [
      "Name",
      "Company",
      "Email",
      "Phone",
      "Message",
      "Status",
      "Source",
      "Created At",
      "Internal Notes",
    ];
    const rows = filteredSubmissions.map((sub) => [
      escapeCsvCell(sub.name),
      escapeCsvCell(sub.company),
      escapeCsvCell(sub.email),
      escapeCsvCell(sub.phone),
      escapeCsvCell(sub.message),
      escapeCsvCell(getStatusMeta(sub.status).label),
      escapeCsvCell(sub.source),
      escapeCsvCell(sub.createdAt ? sub.createdAt.toISOString() : ""),
      escapeCsvCell(sub.internalNotes),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n",
    );
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `kenz-contact-submissions-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveCrm = async () => {
    if (!activeSubmission || saving) return;

    const statusChanged = draftStatus !== activeSubmission.status;
    const notesChanged = draftNotes !== activeSubmission.internalNotes;

    setSaving(true);
    setSaveError(null);

    try {
      await updateSubmissionCrm(activeSubmission.id, {
        status: draftStatus,
        internalNotes: draftNotes,
      });

      onSubmissionUpdated(activeSubmission.id, {
        status: draftStatus,
        internalNotes: draftNotes,
        updatedAt: new Date(),
      });

      onToast("success", getUpdateSuccessMessage(statusChanged, notesChanged));
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";

      const msg =
        code === "permission-denied"
          ? "Permission denied by Firestore Security Rules."
          : err instanceof Error
            ? err.message
            : "Failed to save CRM updates to Firestore.";

      setSaveError(msg);
      onToast("error", msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Search, Filters, Import & Export */}
      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardContent className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                aria-label="Search submissions by name, company, email, or phone"
                placeholder="Search by name, company, email, or phone..."
                className="pl-9 pr-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08172E]/25"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08172E]/25"
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setImportOpen(true)}
              className="shrink-0 border-[#08172E]/20 text-[#08172E] hover:bg-slate-50"
            >
              <Upload className="h-4 w-4 text-[#B48327]" />
              <span>Import CSV</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleExportCsv}
              disabled={filteredSubmissions.length === 0}
              className="shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Submissions Table */}
      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 py-4">
          <CardTitle className="font-display text-base font-bold text-[#08172E]">
            Contact Submissions ({filteredSubmissions.length}
            {hasActiveFilters && submissions.length !== filteredSubmissions.length
              ? ` of ${submissions.length}`
              : ""}
            )
          </CardTitle>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-medium text-[#08172E] underline-offset-4 hover:underline"
            >
              Clear filters
            </button>
          )}
        </CardHeader>

        {filteredSubmissions.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <Inbox className="h-9 w-9 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              {submissions.length === 0
                ? "No submissions in Firestore"
                : "No submissions match your search or filters"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {submissions.length === 0
                ? "New inquiries from the Contact page or imported CSV files will appear here."
                : "Try adjusting your search query, status filter, or date range."}
            </p>
            {hasActiveFilters && submissions.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="mt-4"
              >
                Reset search &amp; filters
              </Button>
            )}
          </CardContent>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageItems.map((sub) => {
                    const statusMeta = getStatusMeta(sub.status);
                    return (
                      <tr
                        key={sub.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#08172E]">
                          {sub.name || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {sub.company || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                          {sub.phone || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {sub.email || "—"}
                        </td>
                        <td className="max-w-[260px] truncate px-4 py-3.5 text-slate-600">
                          {sub.message || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                          {formatDisplayDate(sub.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                              statusMeta.badgeClass,
                            )}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectSubmissionId(sub.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
                <span>
                  Page {currentPage} of {totalPages} ({filteredSubmissions.length}{" "}
                  results)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Details Drawer */}
      {activeSubmission && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
          onClick={() => onSelectSubmissionId(null)}
        >
          <aside
            role="dialog"
            aria-label="Submission details"
            className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B48327]">
                  Submission Details
                </p>
                <h3 className="font-display text-lg font-bold text-[#08172E]">
                  {activeSubmission.name || "Submission"}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close submission drawer"
                onClick={() => onSelectSubmissionId(null)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Customer Submitted Fields (Read-Only) */}
              <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Name
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-900">
                      {activeSubmission.name || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Company
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-slate-800">
                      {activeSubmission.company || "Not provided"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Email
                    </div>
                    <div className="mt-0.5 break-all text-sm text-slate-800">
                      {activeSubmission.email || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Submitted ({activeSubmission.source})
                    </div>
                    <div className="mt-0.5 text-xs text-slate-700">
                      {formatDisplayDate(activeSubmission.createdAt)}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="text-xs font-medium text-slate-500">
                      Phone Number
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900">
                        {activeSubmission.phone || "—"}
                      </span>
                      {phoneActions && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(
                                  activeSubmission.phone,
                                );
                                setCopiedPhone(true);
                                onToast("success", "Phone number copied");
                                window.setTimeout(
                                  () => setCopiedPhone(false),
                                  2000,
                                );
                              } catch {
                                onToast(
                                  "error",
                                  "Unable to copy phone number",
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-[#08172E]"
                          >
                            {copiedPhone ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <a
                            href={phoneActions.telHref}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#08172E] shadow-sm transition-colors hover:bg-slate-50"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>Call</span>
                          </a>

                          <a
                            href={phoneActions.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 shadow-sm transition-colors hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Original Message
                  </div>
                  <div className="mt-1.5 whitespace-pre-wrap rounded-md border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-800">
                    {activeSubmission.message || "No message provided."}
                  </div>
                </div>
              </div>

              {/* CRM Management Fields */}
              <div className="space-y-4">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#08172E]">
                  CRM Management
                </h4>

                <div className="space-y-1.5">
                  <label
                    htmlFor="drawer-status"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Status
                  </label>
                  <select
                    id="drawer-status"
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as SubmissionStatus)
                    }
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08172E]/25"
                    disabled={saving}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="drawer-notes"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Internal Notes
                  </label>
                  <Textarea
                    id="drawer-notes"
                    placeholder="Add internal follow-up notes (only visible to admin)..."
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    disabled={saving}
                    className="min-h-[130px]"
                  />
                </div>

                {activeSubmission.updatedAt && (
                  <p className="text-xs text-slate-500">
                    Last updated: {formatDisplayDate(activeSubmission.updatedAt)}
                  </p>
                )}

                {saveError && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {saveError}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onSelectSubmissionId(null)}
                disabled={saving}
              >
                Close
              </Button>
              <Button
                type="button"
                className="bg-[#08172E] hover:bg-[#0E264A]"
                onClick={() => void handleSaveCrm()}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Import CSV Modal */}
      <ImportCsvModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        existingSubmissions={submissions}
        onImportComplete={onImportComplete}
        onToast={onToast}
      />
    </div>
  );
}
