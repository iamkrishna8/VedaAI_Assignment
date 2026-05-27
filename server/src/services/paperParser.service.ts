import { Difficulty, IGeneratedPaper, IQuestion, ISection } from '../types/assignment.types';
import { AppError } from '../utils/appError';
import { parseAiJson } from '../utils/parseAiJson';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

const normalizeDifficulty = (value: unknown): Difficulty => {
  const d = String(value ?? 'medium').toLowerCase();
  if (DIFFICULTIES.includes(d as Difficulty)) return d as Difficulty;
  return 'medium';
};

const normalizeQuestion = (raw: Record<string, unknown>, index: number): IQuestion => {
  const text = String(
    raw.text ?? raw.questionText ?? raw.question ?? `Question ${index + 1}`
  ).trim();

  if (!text) {
    throw new AppError(`Question ${index + 1} is missing text`, 502);
  }

  const correctAnswer =
    raw.correctAnswer ??
    raw.correct_answer ??
    raw.correctOption ??
    raw.correct_option ??
    raw.answer ??
    raw.solution;
  const answerStr =
    correctAnswer != null && String(correctAnswer).trim()
      ? String(correctAnswer).trim()
      : undefined;

  return {
    text,
    difficulty: normalizeDifficulty(raw.difficulty),
    marks: Math.max(0, Number(raw.marks) || 1),
    type: raw.type ? String(raw.type) : undefined,
    correctAnswer: answerStr,
  };
};

const sectionLabel = (raw: Record<string, unknown>, index: number): string => {
  if (raw.label) return String(raw.label).trim();
  const title = String(raw.title ?? '');
  const match = title.match(/section\s*([a-z])/i);
  if (match) return match[1].toUpperCase();
  return String.fromCharCode(65 + index);
};

const normalizeSection = (raw: Record<string, unknown>, index: number): ISection => {
  const questionsRaw = Array.isArray(raw.questions) ? raw.questions : [];

  return {
    label: sectionLabel(raw, index),
    title: raw.title ? String(raw.title) : undefined,
    questions: questionsRaw.map((q, i) =>
      normalizeQuestion(q as Record<string, unknown>, i)
    ),
  };
};

/** Parse raw LLM JSON and map to Mongoose-safe generatedPaper (never store raw string). */
export const parseGeneratedPaper = (
  aiJson: string,
  expectedMarks?: number
): IGeneratedPaper => {
  let parsed: unknown;

  try {
    parsed = parseAiJson(aiJson);
  } catch {
    throw new AppError('AI response is not valid JSON', 502);
  }

  const root = parsed as Record<string, unknown>;
  const sectionsRaw = Array.isArray(root.sections) ? root.sections : [];

  if (sectionsRaw.length === 0) {
    throw new AppError('AI response has no sections', 502);
  }

  const sections = sectionsRaw.map((s, i) =>
    normalizeSection(s as Record<string, unknown>, i)
  );

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  if (totalQuestions === 0) {
    throw new AppError('AI response has no questions', 502);
  }

  const totalMarks = sections.reduce(
    (sum, s) => sum + s.questions.reduce((qSum, q) => qSum + q.marks, 0),
    0
  );

  if (expectedMarks && totalMarks !== expectedMarks) {
    console.warn(
      `Marks mismatch: expected ${expectedMarks}, got ${totalMarks} — saving anyway`
    );
  }

  return {
    sections,
    generatedAt: new Date(),
    totalMarks,
  };
};

/** Count questions missing correctAnswer after parse (should be 0 when schema is used). */
export const countMissingAnswers = (paper: IGeneratedPaper): number => {
  let missing = 0;
  for (const section of paper.sections) {
    for (const q of section.questions) {
      if (!q.correctAnswer?.trim()) missing += 1;
    }
  }
  return missing;
};
