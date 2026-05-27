import type { LucideIcon } from "lucide-react";

interface PageHeadingProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}

export function PageHeading({ title, subtitle, icon: Icon }: PageHeadingProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        {Icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-100 bg-white text-zinc-600 shadow-[var(--shadow-card)]">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
        ) : (
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          {title}
        </h1>
      </div>
      {subtitle && (
        <p
          className={`mt-1.5 text-sm text-zinc-500 ${Icon ? "pl-[52px]" : "pl-[18px]"}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
