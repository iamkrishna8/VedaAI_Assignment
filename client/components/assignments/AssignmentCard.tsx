import Link from "next/link";
import { FileText } from "lucide-react";
import type { Assignment } from "@/lib/types/assignment";
import { formatDate } from "@/lib/utils/format";
import { CardMenu } from "@/components/ui/CardMenu";

interface AssignmentCardProps {
  assignment: Assignment;
  onDelete?: (id: string) => void;
  showIcon?: boolean;
}

export function AssignmentCard({
  assignment,
  onDelete,
  showIcon = false,
}: AssignmentCardProps) {
  return (
    <article className="relative rounded-[var(--radius-lg)] border border-zinc-100 bg-white p-5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-md">
      {showIcon && (
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-100 bg-zinc-50 text-zinc-500">
          <FileText className="h-4 w-4" strokeWidth={1.75} />
        </div>
      )}
      <div className={`flex items-start justify-between gap-2 ${showIcon ? "mb-4" : "mb-6"}`}>
        <Link
          href={`/assignments/${assignment._id}`}
          className="line-clamp-2 flex-1 text-base font-semibold text-zinc-900 hover:underline"
        >
          {assignment.title}
        </Link>
        {onDelete && (
          <CardMenu
            viewHref={`/assignments/${assignment._id}`}
            onDelete={() => onDelete(assignment._id)}
          />
        )}
      </div>
      <dl className="flex justify-between gap-4 text-xs text-zinc-500">
        <div>
          <dt className="sr-only">Assigned on</dt>
          <dd>
            <span className="font-semibold text-zinc-700">Assigned on:</span>{" "}
            {formatDate(assignment.createdAt)}
          </dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">Due</dt>
          <dd>
            <span className="font-semibold text-zinc-700">Due:</span>{" "}
            {formatDate(assignment.dueDate)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
