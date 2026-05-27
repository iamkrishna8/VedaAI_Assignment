"use client";

import { CheckCircle2 } from "lucide-react";

interface SuccessModalProps {
  open: boolean;
  title: string;
  message: string;
  hint?: string;
}

export function SuccessModal({
  open,
  title,
  message,
  hint = "Redirecting to assignments…",
}: SuccessModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-emerald-300 bg-white px-8 py-10 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden />
        </div>
        <h2
          id="success-modal-title"
          className="mt-5 text-xl font-bold text-emerald-900"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-800">{message}</p>
        <p className="mt-5 text-xs font-medium text-zinc-500">{hint}</p>
      </div>
    </div>
  );
}
