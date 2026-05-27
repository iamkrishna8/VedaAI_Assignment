import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyAssignmentsIllustration } from "@/components/illustrations/EmptyAssignments";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center lg:py-20">
      <EmptyAssignmentsIllustration />
      <h2 className="mt-8 text-xl font-semibold text-zinc-900">
        No assignments yet
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-500">
        Create your first assignment to start collecting and grading student
        submissions. You can set up rubrics, define marking criteria, and let
        AI assist with grading.
      </p>
      <Link
        href="/create"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
      >
        <Plus className="h-4 w-4" />
        Create Your First Assignment
      </Link>
    </div>
  );
}
