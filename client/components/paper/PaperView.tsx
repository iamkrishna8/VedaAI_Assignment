"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import type { GeneratedPaper } from "@/lib/types/assignment";
import {
  formatAnswerKeyEntry,
  paperAnswerKeyNeedsEnrichment,
} from "@/lib/utils/parseQuestion";
import {
  buildPaperSegments,
  descriptivePaperInstruction,
  descriptiveSectionTitle,
  flattenPaperQuestions,
  groupQuestionsByDifficulty,
  paperUsesDescriptiveLayout,
  segmentInstruction,
} from "@/lib/utils/paperLayout";
import { StudentInfoForm } from "./StudentInfoForm";
import { QuestionItem } from "./QuestionItem";

export interface PaperMeta {
  title: string;
  schoolName: string;
  subject: string;
  className: string;
  duration: string;
  totalMarks: number;
}

interface PaperViewProps {
  paper: GeneratedPaper;
  meta: PaperMeta;
  showAnswerKey?: boolean;
  assignmentId?: string;
  onPaperUpdate?: (paper: GeneratedPaper) => void;
}

export function PaperView({
  paper,
  meta,
  showAnswerKey = true,
  assignmentId,
  onPaperUpdate,
}: PaperViewProps) {
  const [student, setStudent] = useState({
    name: "",
    rollNumber: "",
    section: "",
  });
  const [displayPaper, setDisplayPaper] = useState(paper);
  const [enrichingAnswers, setEnrichingAnswers] = useState(false);
  const enrichStarted = useRef(false);

  useEffect(() => {
    setDisplayPaper(paper);
    enrichStarted.current = false;
  }, [paper]);

  useEffect(() => {
    if (!assignmentId || enrichStarted.current) return;
    if (!paperAnswerKeyNeedsEnrichment(displayPaper)) return;

    enrichStarted.current = true;
    let cancelled = false;

    (async () => {
      setEnrichingAnswers(true);
      try {
        const res = await assignmentsApi.enrichAnswers(assignmentId);
        const updated = res.data.assignment.generatedPaper;
        if (!cancelled && updated) {
          setDisplayPaper(updated);
          onPaperUpdate?.(updated);
        }
      } catch {
        /* answers may still be missing */
      } finally {
        if (!cancelled) setEnrichingAnswers(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [assignmentId, displayPaper, onPaperUpdate]);

  const isDescriptivePaper = useMemo(
    () => paperUsesDescriptiveLayout(displayPaper),
    [displayPaper]
  );
  const segments = useMemo(() => buildPaperSegments(displayPaper), [displayPaper]);
  const allQuestions = useMemo(
    () => flattenPaperQuestions(displayPaper),
    [displayPaper]
  );

  const computedMarks =
    displayPaper.totalMarks ??
    allQuestions.reduce((sum, q) => sum + q.marks, 0);

  const answerKeyItems = useMemo(() => {
    return allQuestions
      .map((q, i) => ({
        number: i + 1,
        text: formatAnswerKeyEntry(q),
      }))
      .filter((item) => item.text.length > 0);
  }, [allQuestions]);

  const totalQuestions = allQuestions.length;
  let questionNum = 0;

  return (
    <article
      id="question-paper"
      className="rounded-lg bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <header className="mb-6 border-b border-zinc-200 pb-5 text-center">
        <p className="text-sm font-semibold text-zinc-800">{meta.schoolName}</p>
        <p className="mt-2 text-sm font-medium text-zinc-700">
          Subject: {meta.subject || "—"}
        </p>
        <p className="text-sm font-medium text-zinc-700">
          Class: {meta.className || "—"}
        </p>
        <div className="mt-4 flex justify-between text-xs text-zinc-600 sm:text-sm">
          <span>Time Allowed: {meta.duration}</span>
          <span>Maximum Marks: {meta.totalMarks || computedMarks}</span>
        </div>
        <p className="mt-3 text-left text-xs italic text-zinc-500">
          All questions are compulsory unless stated otherwise.
        </p>
      </header>

      <StudentInfoForm value={student} onChange={setStudent} />

      {isDescriptivePaper ? (
        <div>
          <h2 className="text-center text-sm font-bold text-zinc-900">
            {descriptiveSectionTitle(displayPaper)}
          </h2>
          <p className="mb-6 text-center text-xs italic text-zinc-500">
            {descriptivePaperInstruction(allQuestions)}
          </p>
          <ol className="list-none space-y-5">
            {allQuestions.map((q, i) => (
              <QuestionItem
                key={q._id ?? `q-${i}`}
                number={i + 1}
                question={q}
                variant="descriptive"
              />
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-10">
          {segments.map((segment, segIdx) => (
            <div key={`${segment.kind}-${segIdx}`}>
              {segment.kind === "mcq" ? (
                <div className="space-y-8">
                  <p className="mb-2 text-center text-xs italic text-zinc-500">
                    {segmentInstruction(segment.kind, segment.questions)}
                  </p>
                  {groupQuestionsByDifficulty(segment.questions).map((group) => (
                    <div key={group.difficulty}>
                      <h3 className="mb-4 border-b border-zinc-200 pb-2 text-sm font-bold text-zinc-900">
                        {group.label}
                      </h3>
                      <ol className="list-none space-y-5">
                        {group.questions.map((q, i) => {
                          questionNum += 1;
                          return (
                            <QuestionItem
                              key={q._id ?? `mcq-${group.difficulty}-${i}`}
                              number={questionNum}
                              question={q}
                              variant="mcq"
                            />
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {(segIdx === 0 || segments[segIdx - 1]?.kind === "mcq") && (
                    <h2 className="text-center text-sm font-bold text-zinc-900">
                      {descriptiveSectionTitle(displayPaper)}
                    </h2>
                  )}
                  <p className="mb-6 text-center text-xs italic text-zinc-500">
                    {descriptivePaperInstruction(segment.questions)}
                  </p>
                  <ol className="list-none space-y-5">
                    {segment.questions.map((q, i) => {
                      questionNum += 1;
                      return (
                        <QuestionItem
                          key={q._id ?? `${segment.kind}-${i}`}
                          number={questionNum}
                          question={q}
                          variant="descriptive"
                        />
                      );
                    })}
                  </ol>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-sm font-bold text-zinc-900">
        End of Question Paper
      </p>

      {showAnswerKey && totalQuestions > 0 && (
        <AnswerKeySection
          items={answerKeyItems}
          loading={enrichingAnswers}
          empty={!enrichingAnswers && answerKeyItems.length === 0}
        />
      )}
    </article>
  );
}

function AnswerKeySection({
  items,
  loading,
  empty,
}: {
  items: { number: number; text: string }[];
  loading?: boolean;
  empty?: boolean;
}) {
  return (
    <section className="mt-8 border-t border-zinc-200 pt-6">
      <h3 className="mb-5 font-bold text-zinc-900">Answer Key:</h3>
      {loading && (
        <p className="mb-4 text-sm text-zinc-500">Loading answer key…</p>
      )}
      {empty && (
        <p className="text-sm text-zinc-500">
          Answer key is not available for this paper yet. Regenerate the
          assignment after restarting the API server.
        </p>
      )}
      {!loading && items.length > 0 && (
        <ol className="list-none space-y-3 text-sm leading-relaxed text-zinc-800">
          {items.map((item) => (
            <li key={item.number}>
              <span className="font-semibold text-zinc-900">{item.number}. </span>
              {item.text}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
