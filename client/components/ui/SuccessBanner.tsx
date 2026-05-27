import { CheckCircle2 } from "lucide-react";

interface SuccessBannerProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function SuccessBanner({
  title,
  subtitle,
  className = "",
}: SuccessBannerProps) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 shadow-sm ${className}`}
    >
      <CheckCircle2
        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
        aria-hidden
      />
      <div className="min-w-0 text-left">
        <p className="text-sm font-semibold text-emerald-900">{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-sm text-emerald-700">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
