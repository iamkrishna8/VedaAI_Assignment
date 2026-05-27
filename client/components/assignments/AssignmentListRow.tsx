import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import type { Assignment } from "@/lib/types/assignment";
import { formatDate } from "@/lib/utils/format";
import { CardMenu } from "@/components/ui/CardMenu";

interface AssignmentListRowProps {
  assignment: Assignment;
  onDelete?: (id: string) => void;
  showIcon?: boolean;
}

export function AssignmentListRow({
  assignment,
  onDelete,
  showIcon = false,
}: AssignmentListRowProps) {
  const href = `/assignments/${assignment._id}`;

  return (
    <article className="rounded-2xl border border-zinc-100 bg-white p-4 shadow-[var(--shadow-card)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        {showIcon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-100 bg-zinc-50 text-zinc-500">
            <FileText className="h-4 w-4" strokeWidth={1.75} />
          </div>
        )}
        <Link
          href={href}
          className="min-w-0 flex-1 text-sm font-semibold text-zinc-900 hover:underline"
        >
          {assignment.title}
        </Link>
        {showIcon && !onDelete && (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden />
        )}
        {onDelete && (
          <CardMenu
            viewHref={href}
            onDelete={() => onDelete(assignment._id)}
          />
        )}
      </div>
      <dl className="space-y-1 text-xs text-zinc-500">
        <div>
          <span className="font-semibold text-zinc-700">Assigned on :</span>{" "}
          {formatDate(assignment.createdAt)}
        </div>
        <div>
          <span className="font-semibold text-zinc-700">Due :</span>{" "}
          {formatDate(assignment.dueDate)}
        </div>
      </dl>
    </article>
  );
}
