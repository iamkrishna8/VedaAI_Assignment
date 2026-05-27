"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { useAssignmentGeneration } from "@/lib/hooks/useAssignmentGeneration";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { resetForm, setErrors, setStep } from "@/lib/store/assignmentFormSlice";
import {
  buildCreatePayload,
  validateStep1,
} from "@/lib/utils/formValidation";
import { PageHeading } from "@/components/layout/PageHeading";
import { SuccessBanner } from "@/components/ui/SuccessBanner";
import { SuccessModal } from "@/components/ui/SuccessModal";
import { ProgressBar } from "./ProgressBar";
import { StepDetailsForm } from "./StepDetailsForm";
import { GenerationProgress } from "./GenerationProgress";

export function CreateWizard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const form = useAppSelector((s) => s.assignmentForm);
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const generationStarted = useRef(false);
  const redirectScheduled = useRef(false);

  const {
    status,
    progress,
    paper,
    error: genError,
    startGeneration,
    beginProgress,
    payload,
  } = useAssignmentGeneration(assignmentId);

  const handleNext = useCallback(async () => {
    const errors = validateStep1(form);
    if (Object.keys(errors).length > 0) {
      dispatch(setErrors(errors));
      return;
    }
    dispatch(setErrors({}));
    setSubmitting(true);
    setApiError(null);
    setCreateSuccess(false);
    setShowCompleteModal(false);
    generationStarted.current = false;
    redirectScheduled.current = false;

    try {
      const res = await assignmentsApi.create(buildCreatePayload(form));
      setAssignmentId(res.data.assignment._id);
      setCreateSuccess(true);
      beginProgress();
      dispatch(setStep(2));
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Failed to create");
    } finally {
      setSubmitting(false);
    }
  }, [dispatch, form, beginProgress]);

  useEffect(() => {
    if (
      assignmentId &&
      form.step === 2 &&
      !generationStarted.current &&
      status === "pending"
    ) {
      generationStarted.current = true;
      startGeneration().catch((e) => {
        setApiError(e instanceof Error ? e.message : "Generation failed");
        generationStarted.current = false;
      });
    }
  }, [assignmentId, form.step, status, startGeneration]);

  useEffect(() => {
    const done =
      status === "completed" && (paper || payload?.hasGeneratedPaper);
    if (!done || redirectScheduled.current) return;

    redirectScheduled.current = true;
    setShowCompleteModal(true);

    const timer = window.setTimeout(() => {
      dispatch(resetForm());
      router.push("/assignments");
    }, 2800);

    return () => window.clearTimeout(timer);
  }, [status, paper, payload?.hasGeneratedPaper, router, dispatch]);

  const isGenerating =
    form.step === 2 && status !== "completed" && status !== "failed";

  return (
    <div className="lg:px-8 lg:py-6">
      <SuccessModal
        open={showCompleteModal}
        title="Assignment created successfully!"
        message="Your question paper has been generated and saved."
        hint="Taking you to assignments…"
      />

      <div className="hidden lg:block">
        <PageHeading
          title="Create Assignment"
          subtitle="Set up a new assignment for your students"
        />
        <div className="mb-6 max-w-2xl">
          <ProgressBar step={form.step} />
        </div>
      </div>

      <div className="px-4 lg:hidden">
        <ProgressBar step={form.step} />
      </div>

      {form.step === 1 && (
        <>
          <StepDetailsForm />
          {apiError && (
            <p className="mx-auto mt-4 max-w-2xl text-sm text-red-600">
              {apiError}
            </p>
          )}
          <div className="fixed bottom-[5.5rem] left-4 right-4 z-20 flex gap-3 lg:static lg:mx-auto lg:mt-8 lg:max-w-2xl lg:px-0">
            <Link
              href="/assignments"
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white py-3 text-sm font-semibold text-zinc-900 lg:flex-none lg:px-8"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Link>
            <button
              type="button"
              onClick={handleNext}
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white disabled:opacity-60 lg:flex-none lg:px-8"
            >
              {submitting ? "Creating assignment…" : "Next"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {form.step === 2 && (
        <div className="mx-auto max-w-3xl space-y-4 px-4 pb-8 lg:px-0">
          {createSuccess && isGenerating && (
            <SuccessBanner
              title="Assignment saved!"
              subtitle="Generating your question paper — please wait."
            />
          )}

          {isGenerating && (
            <GenerationProgress
              status={status}
              progress={progress}
              error={genError ?? apiError}
            />
          )}

          {status === "failed" && !paper && (
            <div className="space-y-4">
              <GenerationProgress
                status="failed"
                progress={progress}
                error={genError ?? apiError ?? "Generation failed"}
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(setStep(1))}
                  className="rounded-full border px-6 py-2 text-sm font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    generationStarted.current = false;
                    redirectScheduled.current = false;
                    startGeneration().catch(() => undefined);
                  }}
                  className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
