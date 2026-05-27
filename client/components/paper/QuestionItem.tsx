import type { Question } from "@/lib/types/assignment";
import { difficultyLabel } from "@/lib/utils/format";
import {
  isMcqType,
  parseQuestionForDisplay,
  type ParsedQuestionDisplay,
} from "@/lib/utils/parseQuestion";

export type QuestionItemVariant = "mcq" | "descriptive";

interface QuestionItemProps {
  number: number;
  question: Question;
  showMarks?: boolean;
  /** Figma: inline [Easy] tags for non-MCQ papers */
  variant?: QuestionItemVariant;
}

function McqOptions({ options }: { options: ParsedQuestionDisplay["options"] }) {
  return (
    <ul className="mt-2.5 space-y-1.5 pl-1 sm:pl-2">
      {options.map((opt) => (
        <li
          key={opt.label}
          className="flex gap-2 text-sm leading-snug text-zinc-800"
        >
          <span className="min-w-7 font-semibold text-zinc-900">
            ({opt.label.toLowerCase()})
          </span>
          <span className="flex-1">{opt.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function QuestionItem({
  number,
  question,
  showMarks = true,
  variant,
}: QuestionItemProps) {
  const parsed = parseQuestionForDisplay(question);
  const showMcqLayout =
    (variant === "mcq" || variant === undefined) &&
    parsed.isMcq &&
    parsed.options.length >= 2;
  const isDescriptive = variant === "descriptive" || (!showMcqLayout && !isMcqType(question.type));

  if (isDescriptive && !showMcqLayout) {
    return (
      <li className="break-inside-avoid text-sm leading-relaxed text-zinc-900">
        <p>
          <span className="font-semibold">{number}. </span>
          <span className="font-semibold">
            [{difficultyLabel(question.difficulty)}]
          </span>{" "}
          <span className="whitespace-pre-line">{parsed.stem}</span>
          {showMarks && (
            <span className="ml-1 font-semibold text-zinc-900">
              [{question.marks} Mark{question.marks !== 1 ? "s" : ""}]
            </span>
          )}
        </p>
      </li>
    );
  }

  return (
    <li className="break-inside-avoid text-sm">
      <p className="leading-relaxed text-zinc-900">
        <span className="font-semibold">{number}. </span>
        <span>{parsed.stem}</span>
        {showMarks && (
          <span className="ml-1 text-xs font-semibold text-zinc-500">
            [{question.marks} Mark{question.marks !== 1 ? "s" : ""}]
          </span>
        )}
      </p>
      {showMcqLayout && <McqOptions options={parsed.options} />}
    </li>
  );
}
