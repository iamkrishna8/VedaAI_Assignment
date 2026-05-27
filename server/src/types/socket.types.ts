import { AssignmentStatus, IGeneratedPaper } from './assignment.types';

/** Real-time payload pushed over WebSocket (replaces polling /status). */
export interface AssignmentUpdatePayload {
  assignmentId: string;
  status: AssignmentStatus;
  progress: number;
  jobId?: string;
  errorMessage?: string;
  hasGeneratedPaper: boolean;
  /** Included when status is `completed` so the client can render without another GET. */
  generatedPaper?: IGeneratedPaper | null;
}
