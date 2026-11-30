import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export interface AdminToastItem {
  id: string;
  type: "success" | "error";
  message: string;
}

interface AdminToastContainerProps {
  toasts: AdminToastItem[];
  onDismiss: (id: string) => void;
}

export function AdminToastContainer({
  toasts,
  onDismiss,
}: AdminToastContainerProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-5 top-5 z-[70] flex w-full max-w-sm flex-col gap-2.5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const isSuccess = toast.type === "success";
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              role={isSuccess ? "status" : "alert"}
              className={
                isSuccess
                  ? "pointer-events-auto flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/95 px-4 py-3 text-sm text-emerald-950 shadow-lg backdrop-blur-sm"
                  : "pointer-events-auto flex items-start gap-3 rounded-lg border border-red-200 bg-red-50/95 px-4 py-3 text-sm text-red-950 shadow-lg backdrop-blur-sm"
              }
            >
              {isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              )}

              <p className="flex-1 font-medium leading-snug">{toast.message}</p>

              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(toast.id)}
                className="rounded p-0.5 text-slate-500 transition-colors hover:bg-black/5 hover:text-slate-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

