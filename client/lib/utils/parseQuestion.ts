import type { Question } from "@/lib/types/assignment";

export interface McqOption {
  label: string;
  text: string;
}

export interface ParsedQuestionDisplay {
  stem: string;
  options: McqOption[];
  isMcq: boolean;
}

const MCQ_TYPES = new Set(["mcq", "multiple_choice", "multiple choice"]);

export function isMcqType(type?: string): boolean {
  if (!type) return false;
  return MCQ_TYPES.has(type.toLowerCase().replace(/\s+/g, "_"));
}

/** Parse options embedded in question text (AI often returns A) B) C) D) inline or on new lines). */
function parseOptionsFromText(text: string): { stem: string; options: McqOption[] } {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const optionLineRe =
    /^([A-Da-d])[.)]\s+(.+)$|^([A-Da-d])\s*[-–:]\s+(.+)$|^Option\s+([A-Da-d])[.:]?\s*(.+)$/i;

  const options: McqOption[] = [];
  const stemParts: string[] = [];

  for (const line of lines) {
    const match = line.match(optionLineRe);
    if (match) {
      const label = (match[1] || match[3] || match[5] || "").toUpperCase();
      const optText = (match[2] || match[4] || match[6] || "").trim();
      if (label && optText) options.push({ label, text: optText });
    } else if (options.length === 0) {
      stemParts.push(line);
    } else {
      // Continuation of last option text
      const last = options[options.length - 1];
      if (last) last.text += ` ${line}`;
    }
  }

  if (options.length >= 2) {
    return { stem: stemParts.join(" ").trim(), options };
  }

  // Inline: "...? A) foo B) bar C) baz D) qux"
  const inlineRe =
    /\s+([A-D])[.)]\s*([\s\S]*?)(?=\s+[A-D][.)]\s*|$)/gi;
  const matches = [...text.matchAll(inlineRe)];

  if (matches.length >= 2) {
    const stem = text.slice(0, matches[0].index).trim().replace(/[?:]\s*$/, "");
    return {
      stem,
      options: matches.map((m) => ({
        label: m[1].toUpperCase(),
        text: m[2].trim().replace(/\s+/g, " "),
      })),
    };
  }

  // (a) (b) (c) (d) lowercase with parentheses
  const parenRe = /\(([a-d])\)\s*([^()]+?)(?=\s*\([a-d]\)|$)/gi;
  const parenMatches = [...text.matchAll(parenRe)];
  if (parenMatches.length >= 2) {
    const stem = text.slice(0, parenMatches[0].index).trim();
    return {
      stem,
      options: parenMatches.map((m) => ({
        label: m[1].toUpperCase(),
        text: m[2].trim(),
      })),
    };
  }

  return { stem: text, options: [] };
}

export function parseQuestionForDisplay(question: Question): ParsedQuestionDisplay {
  const typeIsMcq = isMcqType(question.type);

  // Extended shape from API (if backend adds options later)
  const raw = question as Question & {
    options?: string[] | { label?: string; text: string }[];
  };

  if (Array.isArray(raw.options) && raw.options.length >= 2) {
    const rawOpts = raw.options as Array<string | { label?: string; text: string }>;
    const options: McqOption[] = rawOpts.map((opt, i) => {
      if (typeof opt === "string") {
        return {
          label: String.fromCharCode(65 + i),
          text: opt,
        };
      }
      return {
        label: (opt.label ?? String.fromCharCode(65 + i)).toUpperCase(),
        text: opt.text,
      };
    });
    return {
      stem: stripAnswerFromText(question.text).trim(),
      options,
      isMcq: true,
    };
  }

  const textForParse = stripAnswerFromText(question.text);
  const { stem, options } = parseOptionsFromText(textForParse);

  if (options.length >= 2) {
    return { stem: stem || textForParse, options, isMcq: true };
  }

  // MCQ type but options not parsed — split numbered list fallback
  if (typeIsMcq) {
    const listRe = /^\s*(\d+[.)]|[ivx]+[.)])\s+(.+)$/i;
    const listLines = textForParse.split(/\n+/).map((l) => l.trim());
    const listOpts: McqOption[] = [];
    const listStem: string[] = [];

    for (const line of listLines) {
      const m = line.match(listRe);
      if (m && listOpts.length < 6) {
        listOpts.push({
          label: String.fromCharCode(65 + listOpts.length),
          text: m[2],
        });
      } else if (listOpts.length === 0) {
        listStem.push(line);
      }
    }

    if (listOpts.length >= 2) {
      return {
        stem: listStem.join(" "),
        options: listOpts,
        isMcq: true,
      };
    }
  }

  return {
    stem: textForParse || question.text,
    options: [],
    isMcq: typeIsMcq,
  };
}

export const DIFFICULTY_ORDER = ["easy", "medium", "hard"] as const;

export function difficultyHeading(difficulty: string): string {
  const map: Record<string, string> = {
    easy: "Easy",
    medium: "Moderate",
    hard: "Challenging",
  };
  return map[difficulty] ?? difficulty;
}

export function groupQuestionsByDifficulty(questions: Question[]) {
  const buckets: Record<string, Question[]> = {
    easy: [],
    medium: [],
    hard: [],
  };

  for (const q of questions) {
    const key = DIFFICULTY_ORDER.includes(q.difficulty as (typeof DIFFICULTY_ORDER)[number])
      ? q.difficulty
      : "medium";
    buckets[key].push(q);
  }

  return DIFFICULTY_ORDER.filter((d) => buckets[d].length > 0).map((d) => ({
    difficulty: d,
    label: difficultyHeading(d),
    questions: buckets[d],
  }));
}

const ANSWER_IN_TEXT_RE =
  /(?:^|\n)\s*(?:correct\s*)?(?:answer|ans)(?:\s*key)?\s*[:\-–]\s*(.+?)(?:\n|$)/i;
const MCQ_LETTER_RE = /^[A-D]$/i;

type QuestionWithAnswer = Question & {
  correct_answer?: string;
  correctOption?: string;
  correct_option?: string;
  answer?: string;
  solution?: string;
};

/** Pull correctAnswer from API field or embedded "Answer: …" line in text. */
export function extractCorrectAnswer(question: Question): string | null {
  const raw = question as QuestionWithAnswer;
  const fromApi =
    question.correctAnswer ??
    raw.correct_answer ??
    raw.correctOption ??
    raw.correct_option ??
    raw.answer ??
    raw.solution;

  if (fromApi?.trim()) {
    return fromApi.trim();
  }

  const match = question.text.match(ANSWER_IN_TEXT_RE);
  if (match?.[1]) {
    return match[1].trim();
  }

  const inline = question.text.match(
    /(?:correct\s*)?(?:answer|ans)\s*[:\-–]\s*\(?([A-Da-d])\)?/i
  );
  if (inline?.[1]) return inline[1].toUpperCase();

  return null;
}

/** Strip trailing answer line from question text for display. */
export function stripAnswerFromText(text: string): string {
  return text.replace(ANSWER_IN_TEXT_RE, "").replace(/\s+$/, "").trim();
}

function formatMcqAnswerDisplay(
  answer: string,
  options: ParsedQuestionDisplay["options"]
): string {
  const letter = answer.trim().match(/^([A-D])/i)?.[1]?.toUpperCase();
  if (!letter) return answer.trim();

  const opt = options.find((o) => o.label === letter);
  if (opt?.text) {
    const text =
      opt.text.length > 120 ? `${opt.text.slice(0, 120)}…` : opt.text;
    return `(${letter.toLowerCase()}) ${text}`;
  }
  return `(${letter.toLowerCase()})`;
}

export function formatAnswerKeyEntry(question: Question): string {
  const parsed = parseQuestionForDisplay(question);
  const raw = extractCorrectAnswer(question);

  if (!raw) return "";

  const letterOnly = /^[A-D]$/i.test(raw.trim());

  if (letterOnly && parsed.options.length >= 2) {
    return formatMcqAnswerDisplay(raw, parsed.options);
  }

  if (letterOnly) {
    return `(${raw.toLowerCase()})`;
  }

  const clean = raw.replace(/\s+/g, " ").trim();
  return clean.length > 280 ? `${clean.slice(0, 280)}…` : clean;
}

export function paperAnswerKeyNeedsEnrichment(paper: {
  sections: { questions: Question[] }[];
}): boolean {
  for (const section of paper.sections) {
    for (const q of section.questions) {
      if (!formatAnswerKeyEntry(q)) return true;
    }
  }
  return false;
}
