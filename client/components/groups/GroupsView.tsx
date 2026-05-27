"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lightbulb,
  Share2,
  Sparkles,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";

interface GroupFeature {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  iconColor: string;
}

const upcomingFeatures: GroupFeature[] = [
  {
    title: "Class sections",
    description:
      "Organize students into 5-A, 5-B, or custom sections — each with its own assignment list.",
    icon: GraduationCap,
    gradient: "from-violet-400/25 via-purple-300/10 to-transparent",
    iconColor: "text-violet-600 bg-violet-100",
  },
  {
    title: "Share assignments",
    description:
      "Push a generated paper to one class or many at once, with due dates per group.",
    icon: Share2,
    gradient: "from-orange-400/20 via-amber-300/10 to-transparent",
    iconColor: "text-orange-600 bg-orange-100",
  },
  {
    title: "Co-teacher access",
    description:
      "Invite fellow teachers at your school to view or co-manage class groups.",
    icon: UserPlus,
    gradient: "from-sky-400/20 via-cyan-300/10 to-transparent",
    iconColor: "text-sky-600 bg-sky-100",
  },
  {
    title: "Group calendar",
    description:
      "See upcoming due dates across all your classes in one school-wide view.",
    icon: Calendar,
    gradient: "from-emerald-400/20 via-teal-300/10 to-transparent",
    iconColor: "text-emerald-600 bg-emerald-100",
  },
];

const previewClasses = [
  {
    name: "Class 5-A",
    subject: "English",
    students: 32,
    assignments: 6,
    color: "border-violet-200/80",
    chip: "bg-violet-100 text-violet-700",
  },
  {
    name: "Class 5-B",
    subject: "English",
    students: 30,
    assignments: 4,
    color: "border-orange-200/80",
    chip: "bg-orange-100 text-orange-700",
  },
  {
    name: "Class 6-A",
    subject: "Science",
    students: 28,
    assignments: 3,
    color: "border-sky-200/80",
    chip: "bg-sky-100 text-sky-700",
  },
];

const guideSteps = [
  {
    step: 1,
    title: "Create your groups",
    body: "Set up classes by grade, section, and subject — e.g. Class 5-A English at your school.",
    icon: UsersRound,
  },
  {
    step: 2,
    title: "Generate on VedaAI",
    body: "Build question papers in Create Assignment, same as you do today.",
    icon: FileText,
  },
  {
    step: 3,
    title: "Assign to a class",
    body: "Pick which group receives the paper, set due date, and track who has received it.",
    icon: Share2,
  },
  {
    step: 4,
    title: "Review as a team",
    body: "Co-teachers can preview papers and answer keys before you print for students.",
    icon: CheckCircle2,
  },
];

function GroupsHero() {
  return (
    <div className="groups-hero toolkit-hero relative mb-10 overflow-hidden rounded-3xl border border-white/60 p-6 sm:p-8">
      <div className="groups-blob groups-blob-1 toolkit-blob" aria-hidden />
      <div className="groups-blob groups-blob-2 toolkit-blob" aria-hidden />
      <div className="groups-blob groups-blob-3 toolkit-blob" aria-hidden />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="groups-badge toolkit-badge mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-violet-50/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 backdrop-blur-sm">
            <Users className="h-3.5 w-3.5" />
            Coming soon
          </span>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
            Manage every class from one place
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
            My Groups will connect your VedaAI assignments to real classrooms —
            share papers, track due dates, and collaborate with co-teachers at
            your school and beyond.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-zinc-800"
          >
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            Create assignment
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/assignments"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-6 py-3 text-sm font-semibold text-zinc-700 backdrop-blur-sm transition hover:bg-white"
          >
            View assignments
          </Link>
        </div>
      </div>
    </div>
  );
}

function ClassPreviewCard({
  name,
  subject,
  students,
  assignments,
  color,
  chip,
  index,
}: (typeof previewClasses)[0] & { index: number }) {
  return (
    <article
      className={`toolkit-card-enter groups-class-card toolkit-glass-card relative overflow-hidden rounded-2xl border-2 ${color} p-5`}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <div className="groups-soon-overlay absolute inset-0 z-20 flex items-center justify-center bg-white/40 backdrop-blur-[2px]">
        <span className="rounded-full bg-violet-600/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
          Preview
        </span>
      </div>
      <div className="relative z-10 opacity-60">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
            <Users className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${chip}`}
          >
            {subject}
          </span>
        </div>
        <h3 className="text-base font-semibold text-zinc-900">{name}</h3>
        <dl className="mt-4 flex gap-6 text-xs text-zinc-500">
          <div>
            <dt className="sr-only">Students</dt>
            <dd>
              <span className="font-semibold text-zinc-700">{students}</span>{" "}
              students
            </dd>
          </div>
          <div>
            <dt className="sr-only">Assignments</dt>
            <dd>
              <span className="font-semibold text-zinc-700">{assignments}</span>{" "}
              papers
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function FeatureCard({ feature, index }: { feature: GroupFeature; index: number }) {
  const Icon = feature.icon;
  return (
    <article
      className="toolkit-card-enter toolkit-glass-card groups-feature-card relative h-full overflow-hidden rounded-2xl border border-white/70 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${feature.gradient}`}
        aria-hidden
      />
      <div className="relative z-10">
        <div
          className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${feature.iconColor}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h3 className="text-sm font-semibold text-zinc-900">{feature.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          {feature.description}
        </p>
      </div>
    </article>
  );
}

function GroupsGuide() {
  return (
    <section className="mt-12">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-violet-600 shadow-sm backdrop-blur-sm">
          <BookOpen className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            How groups will work with VedaAI
          </h2>
          <p className="text-xs text-zinc-500">
            A simple flow designed for school teachers
          </p>
        </div>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2">
        {guideSteps.map(({ step, title, body, icon: Icon }, index) => (
          <li
            key={step}
            className="toolkit-guide-card toolkit-glass-card flex gap-4 rounded-2xl border border-white/70 p-5"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold text-white shadow-md">
              {step}
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2">
                <Icon className="h-4 w-4 text-violet-500" strokeWidth={1.75} />
                <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-zinc-600">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="groups-tip toolkit-tip mt-6 rounded-2xl border border-dashed border-violet-200/80 bg-violet-50/40 px-5 py-4 backdrop-blur-sm">
        <p className="flex items-start gap-2 text-sm text-violet-900">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <span>
            <strong className="font-semibold">Until groups launch:</strong> Create
            assignments as usual and use{" "}
            <Link href="/library" className="font-semibold underline">
              My Library
            </Link>{" "}
            to reopen papers you&apos;ve shared with different sections manually.
          </span>
        </p>
      </div>
    </section>
  );
}

export function GroupsView() {
  return (
    <div className="groups-page toolkit-page relative px-4 pb-24 pt-4 lg:px-8 lg:pb-8 lg:pt-6">
      <div
        className="groups-page-glow toolkit-page-glow pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="groups-page-orb groups-page-orb-1 toolkit-page-orb" />
        <div className="groups-page-orb groups-page-orb-2 toolkit-page-orb" />
      </div>

      <div className="relative z-10">
        <PageHeading
          icon={Users}
          title="My Groups"
          subtitle="Organize classes, share AI-generated assignments, and collaborate with fellow teachers."
        />

        <GroupsHero />

        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-zinc-900">
              Your classes — preview
            </h2>
            <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
              Sample layout
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {previewClasses.map((cls, i) => (
              <ClassPreviewCard key={cls.name} {...cls} index={i} />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-900">
              What&apos;s coming
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Features we&apos;re building for your school workflow
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {upcomingFeatures.map((feature, i) => (
              <FeatureCard key={feature.title} feature={feature} index={i} />
            ))}
          </div>
        </section>

        <GroupsGuide />
      </div>
    </div>
  );
}
