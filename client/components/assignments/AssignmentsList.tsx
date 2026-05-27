"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import type { Assignment } from "@/lib/types/assignment";
import { AssignmentCard } from "./AssignmentCard";
import { AssignmentListRow } from "./AssignmentListRow";
import { EmptyState } from "./EmptyState";
import { PageHeading } from "@/components/layout/PageHeading";
import { AssignmentsToolbar } from "@/components/layout/AssignmentsToolbar";
import { MobileFilterBar } from "@/components/layout/MobileFilterBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toast, type ToastVariant } from "@/components/ui/Toast";

export function AssignmentsList() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{
    variant: ToastVariant;
    title: string;
    message?: string;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await assignmentsApi.list();
      setAssignments(res.data.assignments ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load assignments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter((a) => a.title.toLowerCase().includes(q));
  }, [assignments, search]);

  const requestDelete = (id: string) => {
    const assignment = assignments.find((a) => a._id === id);
    if (!assignment) return;
    setPendingDelete({ id, title: assignment.title });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { id, title } = pendingDelete;
    setDeleting(true);
    try {
      await assignmentsApi.delete(id);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      setPendingDelete(null);
      setToast({
        variant: "success",
        title: "Successfully deleted!",
        message: `"${title}" has been removed from your assignments.`,
      });
    } catch (e) {
      setToast({
        variant: "error",
        title: "Could not delete",
        message: e instanceof Error ? e.message : "Delete failed. Please try again.",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-20 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (assignments.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete assignment?"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete assignment"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setPendingDelete(null)}
      />
      <Toast
        open={Boolean(toast)}
        variant={toast?.variant ?? "success"}
        title={toast?.title ?? ""}
        message={toast?.message}
        onClose={() => setToast(null)}
      />
      <div className="hidden px-8 pt-6 lg:block">
        <PageHeading
          title="Assignments"
          subtitle="Manage and create assignments for your classes."
        />
        <AssignmentsToolbar search={search} onSearchChange={setSearch} />
        <div className="grid gap-5 sm:grid-cols-2">
          {filtered.map((a) => (
            <AssignmentCard key={a._id} assignment={a} onDelete={requestDelete} />
          ))}
        </div>
        <div className="pointer-events-none fixed bottom-8 left-1/2 z-20 -translate-x-1/2 lg:left-[calc(var(--sidebar-width)+50%)]">
          <Link
            href="/create"
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" />
            Create Assignment
          </Link>
        </div>
      </div>

      <div className="space-y-3 px-4 pb-4 lg:hidden">
        <MobileFilterBar search={search} onSearchChange={setSearch} />
        {filtered.map((a) => (
          <AssignmentListRow
            key={a._id}
            assignment={a}
            onDelete={requestDelete}
          />
        ))}
      </div>
    </>
  );
}
