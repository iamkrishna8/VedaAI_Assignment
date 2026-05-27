export type Difficulty = "easy" | "medium" | "hard";

export type AssignmentStatus =
  | "pending"
  | "queued"
  | "processing"
  | "completed"
  | "failed";

export interface Question {
  _id?: string;
  text: string;
  difficulty: Difficulty;
  marks: number;
  type?: string;
  /** Model answer or correct option letter from API */
  correctAnswer?: string;
  /** Present when API returns structured MCQ options */
  options?: string[] | { label?: string; text: string }[];
}

export interface Section {
  label: string;
  title?: string;
  questions: Question[];
}

export interface GeneratedPaper {
  sections: Section[];
  generatedAt?: string;
  totalMarks?: number;
}

export interface Assignment {
  _id: string;
  title: string;
  dueDate: string;
  questionTypes: string[];
  totalQuestions: number;
  totalMarks: number;
  instructions: string;
  fileUrl: string;
  inputText: string;
  structuredPrompt?: string;
  status: AssignmentStatus;
  jobId?: string;
  errorMessage?: string;
  progress: number;
  generatedPaper?: GeneratedPaper | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentUpdatePayload {
  assignmentId: string;
  status: AssignmentStatus;
  progress: number;
  jobId?: string;
  errorMessage?: string;
  hasGeneratedPaper: boolean;
  generatedPaper?: GeneratedPaper | null;
}

export interface ApiSuccess<T> {
  status: "success";
  data: T;
  results?: number;
  message?: string;
}

export interface ApiError {
  status: "fail" | "error";
  message: string;
}

export interface CreateAssignmentBody {
  title: string;
  dueDate: string;
  totalQuestions: number;
  totalMarks: number;
  inputText: string;
  questionTypes?: string[];
  instructions?: string;
  fileUrl?: string;
}
