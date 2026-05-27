interface ProgressBarProps {
  step: number;
  total?: number;
}

export function ProgressBar({ step, total = 2 }: ProgressBarProps) {
  const pct = (step / total) * 100;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
      <div
        className="h-full rounded-full bg-zinc-900 transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
