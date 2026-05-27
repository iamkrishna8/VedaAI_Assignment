import { Queue } from 'bullmq';
import redisConnection from '../config/redis';

export const ASSIGNMENT_QUEUE_NAME = 'assignment-generation';

export type AssignmentJobName = 'generate-questions' | 'generate-pdf';

export interface AssignmentJobData {
  assignmentId: string;
}

export const assignmentQueue = new Queue<AssignmentJobData, void, AssignmentJobName>(
  ASSIGNMENT_QUEUE_NAME,
  {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  }
);

export const enqueueAssignmentGeneration = async (assignmentId: string) => {
  const job = await assignmentQueue.add('generate-questions', { assignmentId });

  return job;
};

export const enqueueAssignmentPdf = async (assignmentId: string) => {
  const job = await assignmentQueue.add('generate-pdf', { assignmentId });
  return job;
};
