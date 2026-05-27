"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { assignmentsApi } from "@/lib/api/assignments";
import type { Assignment } from "@/lib/types/assignment";
import {
  pickRecentAssignments,
  pickRecentlyCreated,
  pickRecentlyViewed,
  type RecentAssignmentItem,
} from "@/lib/utils/recentAssignments";

const RECENT_LIMIT = 5;
const LIBRARY_SECTION_LIMIT = 12;

export function useRecentAssignments(limit = RECENT_LIMIT) {
  const pathname = usePathname();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await assignmentsApi.list();
      setAssignments(res.data.assignments ?? []);
    } catch {
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onRecent = () => setTick((n) => n + 1);
    window.addEventListener("veda-recent-updated", onRecent);
    return () => window.removeEventListener("veda-recent-updated", onRecent);
  }, []);

  const recent = useMemo(
    () => pickRecentAssignments(assignments, limit),
    [assignments, limit, pathname, tick]
  );

  const viewed = useMemo(
    () => pickRecentlyViewed(assignments, LIBRARY_SECTION_LIMIT),
    [assignments, pathname, tick]
  );

  const created = useMemo(
    () => pickRecentlyCreated(assignments, LIBRARY_SECTION_LIMIT),
    [assignments, pathname, tick]
  );

  return { recent, viewed, created, loading, total: assignments.length };
}
