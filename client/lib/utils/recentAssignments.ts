import type { Assignment } from "@/lib/types/assignment";

const STORAGE_KEY = "veda_recent_assignment_views";
const MAX_STORED = 25;

export type RecentReason = "viewed" | "created";

export interface RecentAssignmentItem {
  assignment: Assignment;
  reason: RecentReason;
}

function readViewMap(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeViewMap(map: Record<string, number>): void {
  const entries = Object.entries(map).sort(([, a], [, b]) => b - a);
  const trimmed = Object.fromEntries(entries.slice(0, MAX_STORED));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

/** Persist that the user opened an assignment preview. */
export function recordAssignmentView(assignmentId: string): void {
  if (typeof window === "undefined" || !assignmentId) return;
  const map = readViewMap();
  map[assignmentId] = Date.now();
  writeViewMap(map);
  window.dispatchEvent(new CustomEvent("veda-recent-updated"));
}

export function getViewTimestamps(): Record<string, number> {
  return readViewMap();
}

/** Recently viewed first, then recently created. */
export function pickRecentAssignments(
  assignments: Assignment[],
  limit = 5
): RecentAssignmentItem[] {
  const views = getViewTimestamps();

  const ranked = assignments.map((assignment) => ({
    assignment,
    viewedAt: views[assignment._id] ?? 0,
    createdAt: new Date(assignment.createdAt).getTime(),
  }));

  ranked.sort((a, b) => {
    const aViewed = a.viewedAt > 0;
    const bViewed = b.viewedAt > 0;
    if (aViewed && bViewed) return b.viewedAt - a.viewedAt;
    if (aViewed) return -1;
    if (bViewed) return 1;
    return b.createdAt - a.createdAt;
  });

  return ranked.slice(0, limit).map(({ assignment, viewedAt }) => ({
    assignment,
    reason: viewedAt > 0 ? "viewed" : "created",
  }));
}

export function pickRecentlyViewed(
  assignments: Assignment[],
  limit = 12
): Assignment[] {
  const views = getViewTimestamps();
  return assignments
    .filter((a) => views[a._id])
    .sort((a, b) => (views[b._id] ?? 0) - (views[a._id] ?? 0))
    .slice(0, limit);
}

export function pickRecentlyCreated(
  assignments: Assignment[],
  limit = 12
): Assignment[] {
  return [...assignments]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit);
}
