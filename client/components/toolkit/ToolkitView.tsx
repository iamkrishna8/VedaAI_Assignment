"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FileQuestion,
  Layers,
  Lightbulb,
  LineChart,
  ListChecks,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";

type ToolStatus = "available" | "coming";

interface ToolkitTool {
  title: string;
  description: string;
  icon: LucideIcon;
  status: ToolStatus;
  href?: string;
  gradient: string;
  iconColor: string;
}

const tools: ToolkitTool[] = [
  {
    title: "AI Assignment Generator",
    description:
      "Turn your chapter notes or syllabus into a full question paper in minutes.",
    icon: Wand2,
    status: "available",
    href: "/create",
    gradient: "from-orange-400/20 via-amber-300/10 to-transparent",
    iconColor: "text-orange-600 bg-orange-100",
  },
  {
    title: "MCQ & Descriptive Mix",
    description:
      "Blend multiple-choice and written questions with balanced difficulty levels.",
    icon: FileQuestion,
    status: "available",
    href: "/create",
    gradient: "from-violet-400/20 via-purple-300/10 to-transparent",
    iconColor: "text-violet-600 bg-violet-100",
  },
  {
    title: "Auto Answer Key",
    description:
      "Every generated paper includes correct answers stored for quick marking.",
    icon: ListChecks,
    status: "available",
    href: "/library",
    gradient: "from-emerald-400/20 via-teal-300/10 to-transparent",
    iconColor: "text-emerald-600 bg-emerald-100",
  },
  {
    title: "Difficulty Planner",
    description:
      "Tag questions Easy, Moderate, or Challenging — aligned to your class level.",
    icon: Layers,
    status: "coming",
    gradient: "from-sky-400/20 via-cyan-300/10 to-transparent",
    iconColor: "text-sky-600 bg-sky-100",
  },
  {
    title: "Lesson Starter Ideas",
    description:
      "Warm-up prompts and discussion questions based on your topic text.",
    icon: Lightbulb,
    status: "coming",
    gradient: "from-amber-400/20 via-yellow-300/10 to-transparent",
    iconColor: "text-amber-600 bg-amber-100",
  },
  {
    title: "Class Performance Insights",
    description:
      "See patterns across assignments to spot topics that need revision.",
    icon: LineChart,
    status: "coming",
    gradient: "from-rose-400/20 via-pink-300/10 to-transparent",
    iconColor: "text-rose-600 bg-rose-100",
  },
];

const guideSteps = [
  {
    step: 1,
    title: "Add your teaching material",
    body: "Paste chapter text, upload notes, or describe the topic in the create flow.",
    icon: BookOpen,
  },
  {
    step: 2,
    title: "Set paper details",
    body: "Choose total questions, marks, question types, and due date for the class.",
    icon: Brain,
  },
  {
    step: 3,
    title: "Let VedaAI generate",
    body: "Our AI builds sections, questions, and an answer key — ready to preview.",
    icon: Sparkles,
  },
  {
    step: 4,
    title: "Review & share",
    body: "Open the paper preview, print or export, and revisit it anytime from My Library.",
    icon: CheckCircle2,
  },
];

function ToolkitHero() {
  return (
    <div className="toolkit-hero relative mb-10 overflow-hidden rounded-3xl border border-white/60 p-6 sm:p-8">
      <div className="toolkit-blob toolkit-blob-1" aria-hidden />
      <div className="toolkit-blob toolkit-blob-2" aria-hidden />
      <div className="toolkit-blob toolkit-blob-3" aria-hidden />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="toolkit-badge mb-4 inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 backdrop-blur-sm">
            <Zap className="h-3.5 w-3.5" />
            Powered by AI
          </span>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
            Your smart assistant for everyday classroom prep
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
            VedaAI helps you design fair, structured assignments faster — so you
            spend less time drafting papers and more time teaching.
          </p>
        </div>
        <Link
          href="/create"
          className="toolkit-cta-shine inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-zinc-800"
        >
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
          Start creating
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolkitTool }) {
  const Icon = tool.icon;
  const isAvailable = tool.status === "available";

  const inner = (
    <article
      className={`toolkit-glass-card group relative h-full overflow-hidden rounded-2xl border border-white/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${!isAvailable ? "opacity-90" : ""}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tool.gradient}`}
        aria-hidden
      />
      <div className="relative z-10">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${tool.iconColor}`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
              isAvailable
                ? "bg-emerald-100 text-emerald-700"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {isAvailable ? "Ready" : "Soon"}
          </span>
        </div>
        <h3 className="text-base font-semibold text-zinc-900">{tool.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          {tool.description}
        </p>
        {isAvailable && (
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] opacity-0 transition-opacity group-hover:opacity-100">
            Open tool
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </article>
  );

  if (isAvailable && tool.href) {
    return (
      <Link href={tool.href} className="block h-full">
        {inner}
      </Link>
    );
  }

  return inner;
}

function TeacherGuide() {
  return (
    <section className="mt-12">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-violet-600 shadow-sm backdrop-blur-sm">
          <BookOpen className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Teacher&apos;s guide
          </h2>
          <p className="text-xs text-zinc-500">
            How to get the best results from VedaAI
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
            <div className="flex flex-col items-center gap-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-violet-500 text-xs font-bold text-white shadow-md">
                {step}
              </span>
              {index < guideSteps.length - 1 && (
                <span className="hidden h-full w-px flex-1 bg-gradient-to-b from-violet-200 to-transparent sm:block" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2">
                <Icon className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-zinc-600">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="toolkit-tip mt-6 rounded-2xl border border-dashed border-violet-200/80 bg-violet-50/40 px-5 py-4 backdrop-blur-sm">
        <p className="flex items-start gap-2 text-sm text-violet-900">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <span>
            <strong className="font-semibold">Pro tip:</strong> Paste clear learning
            objectives in the instructions field — the AI uses them for subject,
            class, and time allowed on the printed paper.
          </span>
        </p>
      </div>
    </section>
  );
}

export function ToolkitView() {
  return (
    <div className="toolkit-page relative px-4 pb-24 pt-4 lg:px-8 lg:pb-8 lg:pt-6">
      <div className="toolkit-page-glow pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="toolkit-page-orb toolkit-page-orb-1" />
        <div className="toolkit-page-orb toolkit-page-orb-2" />
      </div>

      <div className="relative z-10">
        <PageHeading
          icon={Sparkles}
          title="AI Teacher's Toolkit"
          subtitle="Smart tools and guidance to help you create better assignments, faster."
        />

        <ToolkitHero />

        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-zinc-900">Toolkit</h2>
          <span className="text-xs text-zinc-500">
            {tools.filter((t) => t.status === "available").length} tools ready
            now
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool, i) => (
            <div
              key={tool.title}
              className="toolkit-card-enter"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <ToolCard tool={tool} />
            </div>
          ))}
        </div>

        <TeacherGuide />
      </div>
    </div>
  );
}
