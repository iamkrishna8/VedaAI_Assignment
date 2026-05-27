import { IGeneratedPaper, IQuestion } from '../types/assignment.types';
import { AppError } from '../utils/appError';
import { parseAiJson } from '../utils/parseAiJson';
import { generateQuestions } from './ai.service';

function needsAnswer(q: IQuestion): boolean {
  return !q.correctAnswer?.trim();
}

export function paperNeedsAnswerEnrichment(paper: IGeneratedPaper): boolean {
  for (const section of paper.sections) {
    for (const q of section.questions) {
      if (needsAnswer(q)) return true;
    }
  }
  return false;
}

function buildAnswerMap(
  items: { key: string }[],
  parsed: Record<string, unknown>
): Map<string, string> {
  const map = new Map<string, string>();

  const entries = parsed.answers;
  if (Array.isArray(entries)) {
    for (const entry of entries) {
      if (!entry || typeof entry !== 'object') continue;
      const row = entry as Record<string, unknown>;
      const key = String(row.key ?? row.id ?? row.index ?? '').trim();
      const value = String(
        row.correctAnswer ?? row.answer ?? row.solution ?? row.value ?? ''
      ).trim();
      if (key && value) map.set(key, value);
    }

    if (map.size === 0 && entries.length === items.length) {
      entries.forEach((entry, idx) => {
        if (typeof entry === 'string' && entry.trim()) {
          map.set(items[idx].key, entry.trim());
        } else if (entry && typeof entry === 'object') {
          const row = entry as Record<string, unknown>;
          const value = String(
            row.correctAnswer ?? row.answer ?? row.solution ?? row.value ?? ''
          ).trim();
          if (value) map.set(items[idx].key, value);
        }
      });
    }
  }

  const keyed = parsed.answerKey;
  if (Array.isArray(keyed)) {
    keyed.forEach((entry, idx) => {
      if (idx < items.length && entry != null) {
        const value =
          typeof entry === 'string'
            ? entry.trim()
            : String(
                (entry as Record<string, unknown>).correctAnswer ??
                  (entry as Record<string, unknown>).answer ??
                  ''
              ).trim();
        if (value) map.set(items[idx].key, value);
      }
    });
  }

  return map;
}

/** Fill missing correctAnswer fields using a focused Gemini call. */
export async function enrichPaperWithAnswers(
  paper: IGeneratedPaper
): Promise<IGeneratedPaper> {
  const items: { key: string; text: string; type?: string }[] = [];

  paper.sections.forEach((section, si) => {
    section.questions.forEach((q, qi) => {
      if (needsAnswer(q)) {
        items.push({
          key: `${si}-${qi}`,
          text: q.text,
          type: q.type,
        });
      }
    });
  });

  if (items.length === 0) return paper;

  const prompt = `You are an expert teacher. For each question, provide the correct answer.

Return ONLY valid JSON (no markdown, no code fences):
{
  "answers": [
    { "key": "0-0", "correctAnswer": "C" }
  ]
}

Rules:
- For MCQ with options A) B) C) D), correctAnswer must be ONE letter: A, B, C, or D.
- For fill-in-the-blank or short/long questions, correctAnswer is the full correct response text.
- Every item in the list MUST have a matching key and a non-empty correctAnswer.

Questions:
${JSON.stringify(items, null, 2)}`;

  const raw = await generateQuestions(prompt, { temperature: 0.2 });
  let parsed: Record<string, unknown>;

  try {
    parsed = parseAiJson<Record<string, unknown>>(raw);
  } catch {
    console.error(
      '[enrich] Failed to parse answer JSON. Preview:',
      raw.slice(0, 400)
    );
    throw new AppError('Failed to parse answer enrichment response', 502);
  }

  const answerMap = buildAnswerMap(items, parsed);

  const sections = paper.sections.map((section, si) => ({
    ...section,
    questions: section.questions.map((q, qi) => {
      if (!needsAnswer(q)) return q;
      const answer = answerMap.get(`${si}-${qi}`);
      return answer ? { ...q, correctAnswer: answer } : q;
    }),
  }));

  return { ...paper, sections };
}

/** Run enrich until all answers present or max attempts reached. */
export async function ensurePaperHasAnswers(
  paper: IGeneratedPaper,
  maxAttempts = 2
): Promise<IGeneratedPaper> {
  let result = paper;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    if (!paperNeedsAnswerEnrichment(result)) return result;
    result = await enrichPaperWithAnswers(result);
  }
  return result;
}
