import { Job, Worker } from 'bullmq';
import Assignment from '../models/assignment.model';
import redisConnection from '../config/redis';
import {
  ASSIGNMENT_QUEUE_NAME,
  AssignmentJobData,
  AssignmentJobName,
} from '../queues/assignment.queue';
import { generateAssignmentPaper, getAIErrorMessage } from '../services/ai.service';
import { ensurePaperHasAnswers } from '../services/answerEnrichment.service';
import { countMissingAnswers } from '../services/paperParser.service';
import { parseGeneratedPaper } from '../services/paperParser.service';
import { buildStructuredPrompt } from '../services/prompt.service';
import { emitAssignmentUpdateFromDoc } from '../socket/assignment.socket';
import { generateAssignmentPdfBase64 } from '../services/pdf.service';

const processGenerationJob = async (
  job: Job<AssignmentJobData, void, AssignmentJobName>
): Promise<void> => {
  const { assignmentId } = job.data;

  try {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} not found`);
    }

    // PDF generation job (separate from Gemini question generation).
    if (job.name === 'generate-pdf') {
      if (!assignment.generatedPaper?.sections?.length) {
        throw new Error('No generated paper found for PDF export');
      }

      console.log(`[Job ${job.id}] Generating PDF export for ${assignmentId}...`);
      const pdfBase64 = await generateAssignmentPdfBase64({
        assignment,
        paper: assignment.generatedPaper,
      });

      assignment.pdfBase64 = pdfBase64;
      assignment.pdfGeneratedAt = new Date();
      await assignment.save();

      console.log(
        `[Job ${job.id}] PDF export saved (${pdfBase64.length} base64 chars)`
      );
      return;
    }

    if (!assignment.inputText?.trim()) {
      throw new Error('inputText is required for generation');
    }

    assignment.status = 'processing';
    assignment.progress = 10;
    assignment.errorMessage = undefined;
    await assignment.save();
    await job.updateProgress(10);
    emitAssignmentUpdateFromDoc(assignment);

    const structuredPrompt = buildStructuredPrompt(assignment);
    assignment.structuredPrompt = structuredPrompt;
    await assignment.save();
    await job.updateProgress(25);
    assignment.progress = 25;
    emitAssignmentUpdateFromDoc(assignment);

    console.log(`[Job ${job.id}] Calling Gemini for assignment ${assignmentId}...`);

    const aiJson = await generateAssignmentPaper(structuredPrompt);
    await job.updateProgress(70);
    assignment.progress = 70;
    emitAssignmentUpdateFromDoc(assignment);

    let generatedPaper = parseGeneratedPaper(aiJson, assignment.totalMarks);

    await job.updateProgress(85);
    assignment.progress = 85;
    emitAssignmentUpdateFromDoc(assignment);

    generatedPaper = await ensurePaperHasAnswers(generatedPaper);

    const stillMissing = countMissingAnswers(generatedPaper);
    if (stillMissing > 0) {
      console.warn(
        `[Job ${job.id}] ${stillMissing} question(s) still missing correctAnswer after enrich`
      );
    }

    assignment.set('generatedPaper', generatedPaper);
    assignment.markModified('generatedPaper');
    assignment.status = 'completed';
    assignment.progress = 100;
    assignment.errorMessage = undefined;
    await assignment.save();
    await job.updateProgress(100);
    emitAssignmentUpdateFromDoc(assignment);
  } catch (error) {
    const message = getAIErrorMessage(error);
    console.error(`[Job ${job.id}] Generation failed:`, message);

    const failed = await Assignment.findByIdAndUpdate(
      assignmentId,
      { status: 'failed', errorMessage: message },
      { returnDocument: 'after' }
    ).select('status progress jobId errorMessage generatedPaper');

    if (failed) emitAssignmentUpdateFromDoc(failed);

    throw new Error(message);
  }
};

let assignmentWorker: Worker<AssignmentJobData, void, AssignmentJobName> | null = null;

export const startAssignmentWorker = (): Worker<
  AssignmentJobData,
  void,
  AssignmentJobName
> => {
  if (assignmentWorker) return assignmentWorker;

  assignmentWorker = new Worker<AssignmentJobData, void, AssignmentJobName>(
    ASSIGNMENT_QUEUE_NAME,
    processGenerationJob,
    {
      connection: redisConnection.duplicate(),
      concurrency: 2,
    }
  );

  assignmentWorker.on('completed', (job) => {
    console.log(`Job ${job.id} completed for assignment ${job.data.assignmentId}`);
  });

  assignmentWorker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed:`, err.message);
  });

  console.log('Assignment worker started');
  return assignmentWorker;
};

