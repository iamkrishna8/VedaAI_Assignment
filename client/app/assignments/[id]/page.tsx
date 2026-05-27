"use client";

import { use, useCallback, useEffect, useState } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { useAssignmentGeneration } from "@/lib/hooks/useAssignmentGeneration";
import type { Assignment } from "@/lib/types/assignment";
import { PaperView, type PaperMeta } from "@/components/paper/PaperView";
import { GenerationProgress } from "@/components/create/GenerationProgress";
import { PreviewBanner } from "@/components/create/PreviewBanner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/Button";
import { RefreshCw } from "lucide-react";
import { recordAssignmentView } from "@/lib/utils/recentAssignments";
import { SCHOOL } from "@/lib/constants/branding";

function parseMeta(assignment: Assignment): PaperMeta {
  const instructions = assignment.instructions ?? "";
  return {
    title: assignment.title,
    schoolName: SCHOOL.name,
    subject:
      instructions.match(/Subject:\s*(.+)/i)?.[1]?.trim() ?? "English",
    className:
      instructions.match(/Class:\s*(.+)/i)?.[1]?.trim() ?? "5th",
    duration:
      instructions.match(/Time allowed:\s*(.+)/i)?.[1]?.trim() ?? "45 minutes",
    totalMarks: assignment.totalMarks,
  };
}

export default function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const trackSocket =
    assignment?.status === "pending" ||
    assignment?.status === "queued" ||
    assignment?.status === "processing";

  const {
    status,
    progress,
    paper: wsPaper,
    error: genError,
    isGenerating,
    startGeneration,
  } = useAssignmentGeneration(trackSocket ? id : null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await assignmentsApi.get(id);
      setAssignment(res.data.assignment);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const handleDownloadPdf = useCallback(() => {
    void assignmentsApi
      .downloadPdf(id)
      .catch((e) =>
        window.alert(
          e instanceof Error ? e.message : "Failed to download PDF"
        )
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (id) recordAssignmentView(id);
  }, [id]);

  useEffect(() => {
    if (wsPaper && assignment) {
      setAssignment((prev) =>
        prev
          ? { ...prev, status: "completed", generatedPaper: wsPaper }
          : prev
      );
    }
  }, [wsPaper, assignment]);

  const paper = wsPaper ?? assignment?.generatedPaper ?? null;
  const activeStatus = wsPaper ? status : (assignment?.status ?? "pending");
  const activeProgress = wsPaper ? progress : (assignment?.progress ?? 0);
  const meta = assignment ? parseMeta(assignment) : null;

  return (
    <DashboardShell
      appHeader={{
        backHref: "/assignments",
        actionLabel: "Create New",
        actionHref: "/create",
        showSparkle: true,
      }}
      hideAppHeader={false}
      mobileSubTitle="Preview"
      mobileBackHref="/assignments"
      mobileShowExport={!!paper}
      onMobileExport={handleDownloadPdf}
    >
      <div className="px-4 py-4 lg:mx-auto lg:max-w-3xl lg:px-8">
        {loading && (
          <div className="flex justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
          </div>
        )}
        {error && <p className="text-center text-sm text-red-600">{error}</p>}

        {!loading && assignment && !paper && (
          <div className="space-y-6">
            {(isGenerating ||
              ["queued", "processing"].includes(activeStatus)) && (
              <GenerationProgress
                status={activeStatus}
                progress={activeProgress}
                error={genError}
              />
            )}
            {activeStatus === "pending" && !isGenerating && (
              <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                <p className="text-sm text-zinc-600">Not generated yet.</p>
                <Button className="mt-4" onClick={() => startGeneration()}>
                  <RefreshCw className="h-4 w-4" />
                  Generate
                </Button>
              </div>
            )}
          </div>
        )}

        {paper && meta && (
          <div className="space-y-4">
            <PreviewBanner onDownload={handleDownloadPdf} />
            <PaperView
              paper={paper}
              meta={meta}
              assignmentId={id}
              onPaperUpdate={(updated) =>
                setAssignment((prev) =>
                  prev ? { ...prev, generatedPaper: updated } : prev
                )
              }
            />
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
