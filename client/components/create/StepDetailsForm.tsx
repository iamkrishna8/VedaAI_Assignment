"use client";

import { Calendar } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setQuestionTypes, updateField } from "@/lib/store/assignmentFormSlice";
import { Select } from "@/components/ui/Select";
import { SUBJECT_OPTIONS } from "@/lib/utils/format";
import { QuestionTypeRowComponent } from "./QuestionTypeRow";
import { FileUploadZone } from "./FileUploadZone";

export function StepDetailsForm() {
  const form = useAppSelector((s) => s.assignmentForm);
  const dispatch = useAppDispatch();

  const update = <K extends keyof typeof form>(
    field: K,
    value: (typeof form)[K]
  ) => dispatch(updateField({ field, value }));

  const handleFile = async (file: File) => {
    update("fileUrl", file.name);
    if (file.type.startsWith("text/") || file.name.endsWith(".txt")) {
      const text = await file.text();
      update("additionalInfo", `${form.additionalInfo}\n${text}`.trim());
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-[var(--shadow-card)] lg:mx-auto lg:max-w-2xl">
      <div className="border-b border-zinc-100 px-5 py-5 lg:px-8">
        <h2 className="text-lg font-semibold text-zinc-900">
          Assignment Details
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Basic information about your assignment
        </p>
      </div>

      <div className="space-y-6 px-5 py-6 lg:px-8">
        <FileUploadZone onFile={handleFile} fileName={form.fileUrl} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-800">
              Assignment Name
            </label>
            <input
              value={form.assignmentName}
              onChange={(e) => update("assignmentName", e.target.value)}
              placeholder="e.g. Quiz on Electricity"
              className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100 ${
                form.errors.assignmentName ? "border-red-400" : "border-zinc-200"
              }`}
            />
            {form.errors.assignmentName && (
              <p className="mt-1 text-xs text-red-600">
                {form.errors.assignmentName}
              </p>
            )}
          </div>
          <Select
            label="Subject"
            value={form.subject}
            onChange={(v) => update("subject", v)}
            options={SUBJECT_OPTIONS}
            error={form.errors.subject}
            placeholder="Select subject"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-800">
            Due Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => update("dueDate", e.target.value)}
              className={`w-full rounded-lg border px-3 py-2.5 pr-10 text-sm outline-none focus:border-zinc-400 ${
                form.errors.dueDate ? "border-red-400" : "border-zinc-200"
              }`}
            />
            <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          </div>
          {form.errors.dueDate && (
            <p className="mt-1 text-xs text-red-600">{form.errors.dueDate}</p>
          )}
        </div>

        <div>
          <div className="mb-3 hidden grid-cols-[1fr_120px_100px_100px] gap-3 text-xs font-medium text-zinc-500 sm:grid">
            <span>Question Type</span>
            <span>No. of Questions</span>
            <span className="text-center">Count</span>
            <span className="text-center">Marks</span>
          </div>
          <div className="rounded-xl border border-zinc-100 px-3">
            {form.questionTypes.map((row) => (
              <QuestionTypeRowComponent
                key={row.id}
                row={row}
                onChange={(updated) => {
                  dispatch(
                    setQuestionTypes(
                      form.questionTypes.map((r) =>
                        r.id === row.id ? updated : r
                      )
                    )
                  );
                }}
              />
            ))}
          </div>
          {form.errors.questionTypes && (
            <p className="mt-2 text-xs text-red-600">
              {form.errors.questionTypes}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-800">
            Additional instructions for better output
          </label>
          <textarea
            value={form.additionalInfo}
            onChange={(e) => update("additionalInfo", e.target.value)}
            rows={3}
            placeholder="Optional notes for the AI..."
            className="w-full resize-y rounded-lg border border-zinc-200 px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
          />
        </div>
      </div>
    </div>
  );
}
