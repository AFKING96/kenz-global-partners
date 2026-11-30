import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginAdmin } from "@/lib/auth";
import { isFirebaseConfigured } from "@/lib/firebase";

interface AdminLoginProps {
  authErrorMessage?: string | null;
}

function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid administrator email or password.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a moment before trying again.";
    case "auth/user-disabled":
      return "This administrator account has been disabled.";
    default:
      return err instanceof Error
        ? err.message
        : "Unable to sign in. Please verify your credentials.";
  }
}

export function AdminLogin({ authErrorMessage }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(authErrorMessage ?? null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await loginAdmin(email, password);
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-5 py-12">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#08172E]">
            KENZ GLOBAL PARTNERS
          </p>
          <div className="mx-auto mt-2.5 h-[2px] w-12 bg-[#C59B27]" />
          <p className="mt-2.5 text-xs font-medium uppercase tracking-widest text-slate-500">
            Admin Dashboard
          </p>
        </div>

        <Card className="border-slate-200/90 bg-white shadow-card">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-600/25 bg-amber-50/70 text-[#08172E]">
              <Lock className="h-5 w-5" />
            </div>
            <CardTitle className="font-display text-xl text-[#08172E]">
              Administrator Sign In
            </CardTitle>
            <CardDescription>
              Sign in with your authorized KENZ administrator credentials.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {!isFirebaseConfigured && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                Firebase environment variables are not configured for this
                deployment. Add your <code>VITE_FIREBASE_*</code> variables in{" "}
                <strong>Vercel → Settings → Environment Variables</strong> (and
                redeploy), or in <code>.env</code> locally.
              </div>
            )}

            {(error || authErrorMessage) && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error ?? authErrorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-slate-800"
                >
                  Email
                </label>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  Password
                </label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-[#08172E] hover:bg-[#0E264A]"
                disabled={submitting || !isFirebaseConfigured}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#08172E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to KENZ Global Partners website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

