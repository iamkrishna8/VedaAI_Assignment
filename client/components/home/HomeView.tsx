"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Clock,
  FileText,
  LayoutGrid,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { TEACHER } from "@/lib/constants/branding";
import { useRecentAssignments } from "@/lib/hooks/useRecentAssignments";

interface QuickLink {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  accent: string;
}

const quickLinks: QuickLink[] = [
  {
    title: "Create assignment",
    description: "Generate a new question paper with AI",
    href: "/create",
    icon: Plus,
    accent: "from-orange-400/25 via-amber-300/10 to-transparent",
  },
  {
    title: "All assignments",
    description: "Browse, search, and manage your papers",
    href: "/assignments",
    icon: FileText,
    accent: "from-violet-400/20 via-purple-300/10 to-transparent",
  },
  {
    title: "My library",
    description: "Recently viewed and created papers",
    href: "/library",
    icon: Clock,
    accent: "from-sky-400/20 via-cyan-300/10 to-transparent",
  },
  {
    title: "AI Teacher's Toolkit",
    description: "Guides and tools for smarter teaching",
    href: "/toolkit",
    icon: Sparkles,
    accent: "from-emerald-400/20 via-teal-300/10 to-transparent",
  },
];

function QuickLinkCard({ link }: { link: QuickLink }) {
  const Icon = link.icon;
  return (
    <Link
      href={link.href}
      className="toolkit-card-enter toolkit-glass-card group relative overflow-hidden rounded-2xl border border-white/70 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${link.accent}`}
        aria-hidden
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-700 shadow-sm">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-zinc-600" />
      </div>
      <h3 className="relative z-10 mt-4 text-sm font-semibold text-zinc-900">
        {link.title}
      </h3>
      <p className="relative z-10 mt-1 text-xs leading-relaxed text-zinc-500">
        {link.description}
      </p>
    </Link>
  );
}

export function HomeView() {
  const { total, loading } = useRecentAssignments(3);

  return (
    <div className="px-4 pb-24 pt-4 lg:px-8 lg:pb-8 lg:pt-6">
      <PageHeading
        icon={LayoutGrid}
        title="Home"
        subtitle={`Welcome back, ${TEACHER.displayName}. Pick up where you left off or start something new.`}
      />

      <div className="toolkit-hero relative mb-8 overflow-hidden rounded-3xl border border-white/60 p-6 sm:p-8">
        <div className="toolkit-blob toolkit-blob-1" aria-hidden />
        <div className="toolkit-blob toolkit-blob-2" aria-hidden />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <span className="toolkit-badge mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700">
              <Sparkles className="h-3.5 w-3.5" />
              VedaAI
            </span>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
              Build exam-ready papers in minutes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              {loading
                ? "Loading your workspace…"
                : total > 0
                  ? `You have ${total} assignment${total === 1 ? "" : "s"} in your workspace.`
                  : "Create your first assignment to get started."}
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            New assignment
          </Link>
        </div>
      </div>

      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Quick actions
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map((link) => (
          <QuickLinkCard key={link.href} link={link} />
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-dashed border-zinc-200 bg-white/60 p-6 text-center sm:text-left">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">My Groups</p>
            <p className="mt-1 text-xs text-zinc-500">
              Organize classes and share assignments with co-teachers — coming
              soon.
            </p>
            <Link
              href="/groups"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Preview feature
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
