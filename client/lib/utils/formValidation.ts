import type { AssignmentFormState } from "@/lib/store/assignmentFormSlice";

function defaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export function validateStep1(form: AssignmentFormState): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = form.assignmentName.trim();

  if (!name) {
    errors.assignmentName = "Assignment name is required";
  }
  if (!form.subject.trim()) {
    errors.subject = "Subject is required";
  }
  if (!form.dueDate) {
    errors.dueDate = "Due date is required";
  }

  const totalQuestions = form.questionTypes.reduce((s, q) => s + q.count, 0);
  if (totalQuestions < 1) {
    errors.questionTypes = "Add at least one question";
  }

  return errors;
}

export function buildCreatePayload(form: AssignmentFormState) {
  const name = form.assignmentName.trim();
  const typeBreakdown = form.questionTypes
    .filter((q) => q.count > 0)
    .map((q) => `${q.count} ${q.type} (${q.marks} marks each)`)
    .join(", ");

  const totalQuestions = form.questionTypes.reduce((s, q) => s + q.count, 0);
  const totalMarks = form.questionTypes.reduce(
    (s, q) => s + q.count * q.marks,
    0
  );

  const questionTypes = form.questionTypes
    .filter((q) => q.count > 0)
    .map((q) => q.type);

  const onlyMcq = questionTypes.length === 1 && questionTypes[0] === "mcq";

  const answerKeyNote = [
    "ANSWER KEY (stored in database): Every generated question MUST include correctAnswer in JSON.",
    onlyMcq
      ? "MCQ: correctAnswer = single letter A, B, C, or D. Options A) B) C) D) in question text."
      : "MCQ: letter A-D. Short/long: full model answer text in correctAnswer.",
  ].join(" ");

  const mcqFormatNote = onlyMcq
    ? [
        "FORMAT FOR MCQ: Each question must include the question stem, then options on separate lines:",
        "A) first option",
        "B) second option",
        "C) third option",
        "D) fourth option",
        "Set type to mcq for every question.",
      ].join("\n")
    : "";

  const instructions = [
    form.additionalInfo.trim(),
    form.duration ? `Time allowed: ${form.duration}` : "",
    form.className ? `Class: ${form.className}` : "",
    `Subject: ${form.subject.trim()}`,
    `Difficulty preference: ${form.difficulty}`,
    `Question breakdown: ${typeBreakdown}`,
    answerKeyNote,
    mcqFormatNote,
  ]
    .filter(Boolean)
    .join("\n");

  const inputText = [
    name,
    form.fileUrl ? `Reference file: ${form.fileUrl}` : "",
    form.additionalInfo.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    title: name,
    dueDate: form.dueDate || defaultDueDate(),
    totalQuestions,
    totalMarks: totalMarks || form.totalMarks,
    questionTypes,
    instructions,
    inputText,
    fileUrl: form.fileUrl || undefined,
  };
}
