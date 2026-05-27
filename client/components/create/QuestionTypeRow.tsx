"use client";

import { Minus, Plus } from "lucide-react";
import { QUESTION_TYPE_OPTIONS } from "@/lib/utils/format";
import type { QuestionTypeRow as Row } from "@/lib/store/assignmentFormSlice";

interface QuestionTypeRowProps {
  row: Row;
  onChange: (row: Row) => void;
}

export function QuestionTypeRowComponent({ row, onChange }: QuestionTypeRowProps) {
  const label =
    QUESTION_TYPE_OPTIONS.find((o) => o.value === row.type)?.label ?? row.type;

  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-zinc-100 py-3 last:border-0 sm:grid-cols-[1fr_120px_100px_100px]">
      <select
        value={row.type}
        onChange={(e) => onChange({ ...row, type: e.target.value })}
        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400"
      >
        {QUESTION_TYPE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="hidden text-xs font-medium text-zinc-500 sm:block">
        No. of Questions
      </div>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onChange({ ...row, count: Math.max(0, row.count - 1) })}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-6 text-center text-sm font-semibold">{row.count}</span>
        <button
          type="button"
          onClick={() => onChange({ ...row, count: row.count + 1 })}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-medium text-zinc-500 sm:hidden">
          Marks
        </span>
        <input
          type="number"
          min={1}
          value={row.marks}
          onChange={(e) =>
            onChange({ ...row, marks: Number(e.target.value) || 1 })
          }
          className="w-full rounded-lg border border-zinc-200 px-2 py-2 text-center text-sm outline-none focus:border-zinc-400"
        />
      </div>
      <p className="col-span-full text-xs text-zinc-400 sm:hidden">{label}</p>
    </div>
  );
}
