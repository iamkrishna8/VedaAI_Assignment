"use client";

import Link from "next/link";
import { ArrowLeft, Bell, LayoutGrid, Sparkles } from "lucide-react";
import { TeacherProfileMenu } from "@/components/brand/TeacherProfileMenu";

interface AppHeaderProps {
  backHref?: string;
  breadcrumb?: string;
  actionLabel?: string;
  actionHref?: string;
  showSparkle?: boolean;
}

export function AppHeader({
  backHref = "/",
  breadcrumb = "Assignment",
  actionLabel,
  actionHref,
  showSparkle = false,
}: AppHeaderProps) {
  return (
    <header className="main-glass-header no-print hidden items-center justify-between border-b px-6 py-3 lg:flex">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        {actionLabel ? (
          <Link
            href={actionHref ?? "#"}
            className="flex items-center gap-2 text-sm font-medium text-zinc-700"
          >
            {showSparkle && (
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            )}
            {actionLabel}
          </Link>
        ) : (
          <>
            <LayoutGrid className="h-4 w-4 text-zinc-400" />
            <span className="text-sm text-zinc-500">{breadcrumb}</span>
          </>
        )}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>
        <TeacherProfileMenu variant="full" />
      </div>
    </header>
  );
}
