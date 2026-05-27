"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Clock,
  Eye,
  FolderOpen,
  Library,
  Plus,
  Sparkles,
} from "lucide-react";
import { useRecentAssignments } from "@/lib/hooks/useRecentAssignments";
import type { Assignment } from "@/lib/types/assignment";
import { AssignmentCard } from "@/components/assignments/AssignmentCard";
import { AssignmentListRow } from "@/components/assignments/AssignmentListRow";
import { PageHeading } from "@/components/layout/PageHeading";

function SectionIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-100 bg-white text-zinc-600 shadow-sm">
      <Icon className="h-4 w-4" strokeWidth={1.75} />
    </div>
  );
}

function LibrarySection({
  title,
  subtitle,
  icon: Icon,
  items,
  emptyMessage,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  items: Assignment[];
  emptyMessage: string;
}) {
  return (
    <section className="mb-10 last:mb-0">
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
        <div className="flex items-start gap-3">
          <SectionIcon icon={Icon} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
              {items.length > 0 && (
                <span className="rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                  {items.length}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--radius-lg)] border border-dashed border-zinc-200 bg-white px-5 py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 text-zinc-400">
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-3 max-w-xs text-sm text-zinc-500">{emptyMessage}</p>
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-2 gap-5 lg:grid">
            {items.map((a) => (
              <AssignmentCard key={a._id} assignment={a} showIcon />
            ))}
          </div>
          <div className="space-y-3 lg:hidden">
            {items.map((a) => (
              <AssignmentListRow key={a._id} assignment={a} showIcon />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function LibraryStats({
  viewedCount,
  createdCount,
}: {
  viewedCount: number;
  createdCount: number;
}) {
  const stats = [
    { label: "Recently viewed", value: viewedCount, icon: Eye },
    { label: "Recently created", value: createdCount, icon: Sparkles },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-3 sm:max-w-md">
      {stats.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-[var(--radius-md)] border border-zinc-100 bg-white px-4 py-3 shadow-[var(--shadow-card)]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-600">
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-semibold tabular-nums text-zinc-900">
              {value}
            </p>
            <p className="truncate text-[11px] text-zinc-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function LibraryEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-zinc-100 bg-white px-6 py-16 text-center shadow-[var(--shadow-card)] lg:py-20">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-100 bg-zinc-50 text-zinc-500">
        <FolderOpen className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <h2 className="mt-6 text-xl font-semibold text-zinc-900">
        Your library is empty
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
        Open an assignment from the list or create a new one — it will appear
        here under recently viewed or recently created.
      </p>
      <Link
        href="/create"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
      >
        <Plus className="h-4 w-4" />
        Create Assignment
      </Link>
    </div>
  );
}

export function LibraryView() {
  const { viewed, created, loading } = useRecentAssignments();

  const viewedIds = new Set(viewed.map((a) => a._id));
  const createdOnly = created.filter((a) => !viewedIds.has(a._id));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  const isEmpty = viewed.length === 0 && createdOnly.length === 0;

  return (
    <div className="px-4 pb-24 pt-4 lg:px-8 lg:pb-8 lg:pt-6">
      <PageHeading
        icon={Library}
        title="My Library"
        subtitle="Quick access to assignments you've opened recently and ones you've just created."
      />

      {isEmpty ? (
        <LibraryEmpty />
      ) : (
        <>
          <LibraryStats
            viewedCount={viewed.length}
            createdCount={createdOnly.length}
          />
          <LibrarySection
            title="Recently viewed"
            subtitle="Assignments you've opened in preview"
            icon={Eye}
            items={viewed}
            emptyMessage="No viewed assignments yet. Open any assignment from the list to add it here."
          />
          <LibrarySection
            title="Recently created"
            subtitle="Your newest assignments, newest first"
            icon={Clock}
            items={createdOnly}
            emptyMessage="No new assignments yet."
          />
        </>
      )}

      {!isEmpty && (
        <div className="pointer-events-none fixed bottom-8 left-1/2 z-20 hidden -translate-x-1/2 lg:left-[calc(var(--sidebar-width)+50%)] lg:block">
          <Link
            href="/assignments"
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 shadow-lg transition hover:bg-zinc-50"
          >
            <FolderOpen className="h-4 w-4 text-zinc-500" />
            View all assignments
            <ArrowRight className="h-4 w-4 text-zinc-400" />
          </Link>
        </div>
      )}
    </div>
  );
}
