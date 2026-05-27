import type { AssignmentStatus } from "@/lib/types/assignment";

interface GenerationProgressProps {
  status: AssignmentStatus | string;
  progress: number;
  error?: string | null;
}

const statusMessages: Record<string, string> = {
  pending: "Preparing generation…",
  queued: "Queued — starting AI worker…",
  processing: "AI is generating your question paper…",
  completed: "Complete!",
  failed: "Generation failed",
};

export function GenerationProgress({
  status,
  progress,
  error,
}: GenerationProgressProps) {
  const pct = Math.min(100, Math.max(progress, 0));
  const barWidth = Math.max(pct, 4);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-20 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="relative mb-8">
        <div className="h-20 w-20 animate-spin rounded-full border-[3px] border-orange-100 border-t-[var(--accent)]" />
        <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[var(--accent)]">
          {pct}%
        </div>
      </div>
      <h2 className="text-lg font-semibold text-zinc-900">
        {statusMessages[status] ?? "Generating…"}
      </h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-500">
        Please keep this tab open. This usually takes under a minute.
      </p>
      <div className="mt-8 w-full max-w-sm">
        <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300 ease-out"
            style={{ width: `${barWidth}%` }}
          />
        </div>
        <p className="mt-2 text-xs font-medium text-zinc-500">{pct}% complete</p>
      </div>
      {error && (
        <p className="mt-6 max-w-md rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
