"use client";

import { useEffect } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

export type ToastVariant = "success" | "error";

interface ToastProps {
  open: boolean;
  variant?: ToastVariant;
  title: string;
  message?: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  open,
  variant = "success",
  title,
  message,
  onClose,
  duration = 4200,
}: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [open, duration, onClose]);

  if (!open) return null;

  const isSuccess = variant === "success";

  return (
    <div
      className="toast-enter fixed top-5 right-4 z-[200] w-[min(100vw-2rem,380px)] sm:right-6"
      role="status"
      aria-live="polite"
    >
      <div
        className={`relative overflow-hidden rounded-2xl border-2 bg-white shadow-2xl ${
          isSuccess
            ? "border-emerald-400/70 shadow-emerald-200/50"
            : "border-red-300/80 shadow-red-200/40"
        }`}
      >
        <div
          className={`absolute inset-x-0 top-0 h-1 ${
            isSuccess
              ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500"
              : "bg-gradient-to-r from-red-400 via-orange-400 to-red-500"
          }`}
          aria-hidden
        />
        <div
          className={`flex items-start gap-3 px-4 py-4 ${
            isSuccess
              ? "bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/80"
              : "bg-gradient-to-br from-red-50/90 via-white to-orange-50/70"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              isSuccess ? "bg-emerald-100" : "bg-red-100"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden />
            ) : (
              <XCircle className="h-6 w-6 text-red-600" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <p
              className={`text-sm font-bold ${
                isSuccess ? "text-emerald-900" : "text-red-900"
              }`}
            >
              {title}
            </p>
            {message && (
              <p
                className={`mt-0.5 text-sm leading-snug ${
                  isSuccess ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1 text-zinc-400 transition hover:bg-black/5 hover:text-zinc-600"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
