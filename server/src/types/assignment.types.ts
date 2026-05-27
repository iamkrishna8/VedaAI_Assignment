export type Difficulty = 'easy' | 'medium' | 'hard';

export type AssignmentStatus =
  | 'pending'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface IQuestion {
  text: string;
  difficulty: Difficulty;
  marks: number;
  type?: string;
  correctAnswer?: string;
}

export interface ISection {
  label: string;
  title?: string;
  questions: IQuestion[];
}

export interface IGeneratedPaper {
  sections: ISection[];
  generatedAt?: Date;
  totalMarks?: number;
}

export interface IAssignment {
  title: string;
  dueDate: Date;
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
  generatedPaper: IGeneratedPaper | null;
  /** Base64-encoded PDF generated for the current paper (download/export). */
  pdfBase64?: string;
  pdfGeneratedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
