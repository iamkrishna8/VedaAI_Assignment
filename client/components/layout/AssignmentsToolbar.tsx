"use client";

import { Filter, Search } from "lucide-react";

interface AssignmentsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
}

export function AssignmentsToolbar({
  search,
  onSearchChange,
  placeholder = "Search Assignment",
}: AssignmentsToolbarProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600"
      >
        <Filter className="h-4 w-4" />
        Filter By
      </button>
      <div className="relative w-full sm:max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-full border border-zinc-200 bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-100"
        />
      </div>
    </div>
  );
}
