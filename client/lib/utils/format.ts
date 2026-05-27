export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return iso;
  }
}

export const QUESTION_TYPE_OPTIONS = [
  { value: "mcq", label: "Multiple choice questions" },
  { value: "short", label: "Short answer questions" },
  { value: "long", label: "Long answer questions" },
  { value: "true_false", label: "True / False questions" },
];

export const SUBJECT_OPTIONS = [
  { value: "Physics", label: "Physics" },
  { value: "Chemistry", label: "Chemistry" },
  { value: "Mathematics", label: "Mathematics" },
  { value: "Biology", label: "Biology" },
  { value: "English", label: "English" },
  { value: "Science", label: "Science" },
];

export function difficultyLabel(d: string): string {
  const map: Record<string, string> = {
    easy: "Easy",
    medium: "Moderate",
    hard: "Challenging",
  };
  return map[d] ?? d;
}
