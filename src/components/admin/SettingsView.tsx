import { useState } from "react";
import type { User } from "firebase/auth";
import { Check, CheckCircle2, Copy, KeyRound, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAdminPasswordReset } from "@/lib/auth";
import { ADMIN_UID, firebaseConfig } from "@/lib/firebase";

interface SettingsViewProps {
  user: User;
  onLogout: () => Promise<void>;
}

export function SettingsView({ user, onLogout }: SettingsViewProps) {
  const [resetSending, setResetSending] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const handlePasswordReset = async () => {
    if (!user.email || resetSending) return;
    setResetSending(true);
    setResetSent(false);
    setResetError(null);

    try {
      await requestAdminPasswordReset(user.email);
      setResetSent(true);
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Unable to send password reset email.",
      );
    } finally {
      setResetSending(false);
    }
  };

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#B48327]" />
            <CardTitle className="font-display text-lg font-bold text-[#08172E]">
              Administrator Account
            </CardTitle>
          </div>
          <CardDescription>
            Authenticated Firebase session details
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-slate-500">
                Administrator Email
              </div>
              <div className="mt-1 text-sm font-semibold text-[#08172E] break-all">
                {user.email ?? "Not available"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">
                Firebase Project ID
              </div>
              <div className="mt-1 text-sm font-medium text-slate-800">
                {firebaseConfig.projectId ?? "—"}
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="text-xs font-medium text-slate-500">
                Administrator UID (for Firestore Security Rules)
              </div>
              <div className="mt-1 flex items-center gap-2">
                <code className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 break-all">
                  {user.uid}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyUid}
                >
                  {copiedUid ? (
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
                </Button>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">
                Last Sign-In
              </div>
              <div className="mt-1 text-xs text-slate-700">
                {user.metadata.lastSignInTime ?? "—"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">
                Client UID Guard
              </div>
              <div className="mt-1 text-xs text-slate-700">
                {ADMIN_UID
                  ? "Enforced via VITE_FIREBASE_ADMIN_UID"
                  : "Enforced by Firestore Security Rules"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200/90 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-display text-base font-bold text-[#08172E]">
            Security &amp; Session
          </CardTitle>
          <CardDescription>
            Send a password reset link or sign out of the dashboard
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {resetSent && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Password reset email sent to {user.email}. Check your inbox.
              </span>
            </div>
          )}

          {resetError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900">
              {resetError}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handlePasswordReset}
              disabled={!user.email || resetSending}
            >
              {resetSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending reset email...</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Send Password Reset Email</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={() => void onLogout()}
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

