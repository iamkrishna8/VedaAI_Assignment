"use client";

import { Filter, Search } from "lucide-react";

interface MobileFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export function MobileFilterBar({ search, onSearchChange }: MobileFilterBarProps) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-sm lg:hidden">
      <button
        type="button"
        className="inline-flex shrink-0 items-center gap-1.5 text-sm text-zinc-500"
      >
        <Filter className="h-4 w-4" />
        Filter
      </button>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Name"
          className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm outline-none"
        />
      </div>
    </div>
  );
}
