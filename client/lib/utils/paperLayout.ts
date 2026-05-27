import type { GeneratedPaper, Question } from "@/lib/types/assignment";
import { groupQuestionsByDifficulty, isMcqType, parseQuestionForDisplay } from "./parseQuestion";

export type PaperSegmentKind = "mcq" | "short" | "long" | "other";

export interface PaperSegment {
  kind: PaperSegmentKind;
  questions: Question[];
}

function isMcqQuestion(q: Question): boolean {
  if (isMcqType(q.type)) return true;
  const parsed = parseQuestionForDisplay(q);
  return parsed.isMcq && parsed.options.length >= 2;
}

function isShortQuestion(q: Question): boolean {
  const t = q.type?.toLowerCase().replace(/\s+/g, "_");
  return t === "short" || t === "short_answer";
}

function isLongQuestion(q: Question): boolean {
  const t = q.type?.toLowerCase().replace(/\s+/g, "_");
  return t === "long" || t === "long_answer";
}

/** Flatten sections into ordered questions (no section headers in UI). */
export function flattenPaperQuestions(paper: GeneratedPaper): Question[] {
  return paper.sections.flatMap((section) => section.questions);
}

/** Group consecutive questions by type for Figma-style blocks (no Section A/B/C). */
export function buildPaperSegments(paper: GeneratedPaper): PaperSegment[] {
  const ordered = flattenPaperQuestions(paper);
  const segments: PaperSegment[] = [];
  let i = 0;

  while (i < ordered.length) {
    const q = ordered[i];

    if (isMcqQuestion(q)) {
      const batch: Question[] = [];
      while (i < ordered.length && isMcqQuestion(ordered[i])) {
        batch.push(ordered[i]);
        i += 1;
      }
      segments.push({ kind: "mcq", questions: batch });
      continue;
    }

    if (isShortQuestion(q)) {
      const batch: Question[] = [];
      while (i < ordered.length && isShortQuestion(ordered[i])) {
        batch.push(ordered[i]);
        i += 1;
      }
      segments.push({ kind: "short", questions: batch });
      continue;
    }

    if (isLongQuestion(q)) {
      const batch: Question[] = [];
      while (i < ordered.length && isLongQuestion(ordered[i])) {
        batch.push(ordered[i]);
        i += 1;
      }
      segments.push({ kind: "long", questions: batch });
      continue;
    }

    const batch: Question[] = [];
    while (
      i < ordered.length &&
      !isMcqQuestion(ordered[i]) &&
      !isShortQuestion(ordered[i]) &&
      !isLongQuestion(ordered[i])
    ) {
      batch.push(ordered[i]);
      i += 1;
    }
    segments.push({ kind: "other", questions: batch });
  }

  return segments;
}

export function segmentInstruction(
  kind: PaperSegmentKind,
  questions: Question[]
): string {
  const marks = questions[0]?.marks ?? 2;

  if (kind === "mcq") {
    return `Choose the correct option for each question. Each question carries ${marks} mark${marks !== 1 ? "s" : ""}.`;
  }
  if (kind === "short") {
    return `Answer briefly in the space provided. Each question carries ${marks} mark${marks !== 1 ? "s" : ""}.`;
  }
  if (kind === "long") {
    return `Answer in detail in the space provided. Each question carries ${marks} mark${marks !== 1 ? "s" : ""}.`;
  }
  return `Attempt all questions. Each question carries ${marks} mark${marks !== 1 ? "s" : ""}.`;
}

export function paperHasMcqQuestions(paper: GeneratedPaper): boolean {
  return flattenPaperQuestions(paper).some((q) => isMcqQuestion(q));
}

/** Figma exam style: inline [Easy]/[Moderate]/[Challenging], no MCQ options. */
export function paperUsesDescriptiveLayout(paper: GeneratedPaper): boolean {
  return !paperHasMcqQuestions(paper);
}

export function descriptiveSectionTitle(paper: GeneratedPaper): string {
  const label = paper.sections[0]?.label?.trim() || "A";
  return label.length === 1 ? `Section ${label}` : label;
}

export function descriptivePaperInstruction(questions: Question[]): string {
  const marks = questions[0]?.marks ?? 2;
  return `Attempt all questions. Each question carries ${marks} mark${marks !== 1 ? "s" : ""}.`;
}

export { groupQuestionsByDifficulty };
