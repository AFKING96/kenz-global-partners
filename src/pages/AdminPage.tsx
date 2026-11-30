import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User } from "firebase/auth";
import {
  AlertCircle,
  BarChart3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import {
  AdminToastContainer,
  type AdminToastItem,
} from "@/components/admin/AdminToast";
import { AnalyticsView } from "@/components/admin/AnalyticsView";
import { OverviewView } from "@/components/admin/OverviewView";
import { SettingsView } from "@/components/admin/SettingsView";
import { SubmissionsView } from "@/components/admin/SubmissionsView";
import { Button } from "@/components/ui/button";
import {
  isAuthorizedAdmin,
  logoutAdmin,
  subscribeToAuthChanges,
} from "@/lib/auth";
import {
  fetchContactSubmissions,
  type ContactSubmission,
  type SubmissionStatus,
} from "@/lib/firestore";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/utils";

type AdminSection = "overview" | "submissions" | "analytics" | "settings";

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "submissions", label: "Contact Submissions", icon: Inbox },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminPage() {
  usePageMeta(
    "Admin Dashboard | KENZ Global Partners",
    "KENZ Global Partners administrator portal.",
  );

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);

  const [toasts, setToasts] = useState<AdminToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: "success" | "error", message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast],
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      if (nextUser && !isAuthorizedAdmin(nextUser)) {
        setAuthError(
          "This account is not authorized to access the KENZ Admin Dashboard.",
        );
        void logoutAdmin();
        setUser(null);
      } else {
        setAuthError(null);
        setUser(nextUser);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const loadSubmissions = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const records = await fetchContactSubmissions();
      setSubmissions(records);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";

      if (code === "permission-denied") {
        setDataError(
          `Access denied by Firestore Security Rules for UID "${user?.uid ?? ""}". Insert this UID in firestore.rules and publish the rules in Firebase Console.`,
        );
      } else {
        setDataError(
          err instanceof Error
            ? err.message
            : "Failed to load contact submissions from Firestore.",
        );
      }
    } finally {
      setLoadingData(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (user && isAuthorizedAdmin(user)) {
      void loadSubmissions();
    } else {
      setSubmissions([]);
    }
  }, [user, loadSubmissions]);

  const handleLogout = async () => {
    await logoutAdmin();
    setSelectedSubmissionId(null);
    setSubmissions([]);
  };

  const handleSelectFromOverview = (sub: ContactSubmission) => {
    setSelectedSubmissionId(sub.id);
    setActiveSection("submissions");
  };

  const handleSubmissionUpdated = (
    id: string,
    updates: { status: SubmissionStatus; internalNotes: string; updatedAt: Date },
  ) => {
    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: updates.status,
              internalNotes: updates.internalNotes,
              updatedAt: updates.updatedAt,
            }
          : item,
      ),
    );
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-[#08172E]" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin authErrorMessage={authError} />;
  }

  const activeTitle =
    SIDEBAR_ITEMS.find((item) => item.id === activeSection)?.label ?? "Overview";

  const SidebarNav = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="border-b border-slate-200 px-5 py-5">
          <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#08172E]">
            KENZ GLOBAL PARTNERS
          </p>
          <div className="mt-2 h-[2px] w-10 bg-[#C59B27]" />
          <p className="mt-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Admin Portal
          </p>
        </div>

        <nav aria-label="Admin sidebar" className="space-y-1 p-3">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  if (mobile) setMobileMenuOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
                  active
                    ? "bg-[#08172E] text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100 hover:text-[#08172E]",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#E5C158]" : "text-slate-500",
                  )}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-slate-200 p-3">
        <Link
          to="/"
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#08172E]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50/80 text-slate-900">
      <AdminToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarNav />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarNav mobile />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-[#08172E] sm:text-xl">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadSubmissions()}
              disabled={loadingData}
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loadingData && "animate-spin")}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <span className="hidden text-xs font-medium text-slate-500 md:inline">
              {user.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          {dataError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">Firestore Access Notice</p>
                <p className="mt-0.5 text-red-800">{dataError}</p>
              </div>
            </div>
          )}

          {loadingData && submissions.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-[#08172E]" />
                <span>Loading submissions from Cloud Firestore...</span>
              </div>
            </div>
          ) : (
            <>
              {activeSection === "overview" && (
                <OverviewView
                  submissions={submissions}
                  onViewAllSubmissions={() => setActiveSection("submissions")}
                  onSelectSubmission={handleSelectFromOverview}
                />
              )}

              {activeSection === "submissions" && (
                <SubmissionsView
                  submissions={submissions}
                  selectedSubmissionId={selectedSubmissionId}
                  onSelectSubmissionId={setSelectedSubmissionId}
                  onSubmissionUpdated={handleSubmissionUpdated}
                  onImportComplete={loadSubmissions}
                  onToast={showToast}
                />
              )}

              {activeSection === "analytics" && (
                <AnalyticsView submissions={submissions} />
              )}

              {activeSection === "settings" && (
                <SettingsView user={user} onLogout={handleLogout} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
