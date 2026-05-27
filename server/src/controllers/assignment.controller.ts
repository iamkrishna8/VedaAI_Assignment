import { NextFunction, Request, Response } from 'express';
import Assignment from '../models/assignment.model';
import { QueueEvents } from 'bullmq';
import { enqueueAssignmentGeneration, enqueueAssignmentPdf, ASSIGNMENT_QUEUE_NAME } from '../queues/assignment.queue';
import redisConnection from '../config/redis';
import { ensurePaperHasAnswers } from '../services/answerEnrichment.service';
import { AppError } from '../utils/appError';
import { catchAsync } from '../utils/catchAsync';
import { emitAssignmentUpdateFromDoc } from '../socket/assignment.socket';
const parseCreateBody = (body: Record<string, unknown>) => {
  const {
    title,
    dueDate,
    questionTypes,
    totalQuestions,
    totalMarks,
    instructions,
    fileUrl,
    inputText,
  } = body;

  if (!title || typeof title !== 'string') {
    throw new AppError('title is required', 400);
  }
  if (!dueDate) {
    throw new AppError('dueDate is required', 400);
  }
  if (totalQuestions === undefined || Number(totalQuestions) < 1) {
    throw new AppError('totalQuestions must be at least 1', 400);
  }
  if (totalMarks === undefined || Number(totalMarks) < 1) {
    throw new AppError('totalMarks must be at least 1', 400);
  }

  return {
    title: String(title).trim(),
    dueDate: new Date(dueDate as string | number | Date),
    questionTypes: Array.isArray(questionTypes)
      ? questionTypes.map(String)
      : [],
    totalQuestions: Number(totalQuestions),
    totalMarks: Number(totalMarks),
    instructions: instructions ? String(instructions) : '',
    fileUrl: fileUrl ? String(fileUrl) : '',
    inputText: inputText ? String(inputText) : '',
  };
};

export const getAllAssignments = catchAsync(async (_req: Request, res: Response) => {
  const assignments = await Assignment.find().sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: assignments.length,
    data: { assignments },
  });
});

export const getAssignment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const assignment = await Assignment.findById(req.params.id);

  if (!assignment) {
    return next(new AppError('Assignment not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { assignment },
  });
});

export const createAssignment = catchAsync(async (req: Request, res: Response) => {
  const payload = parseCreateBody(req.body);
  const assignment = await Assignment.create(payload);

  res.status(201).json({
    status: 'success',
    data: { assignment },
  });
});

const assignmentIdParam = (id: string | string[]): string =>
  Array.isArray(id) ? id[0] : id;

async function enrichAndSaveAssignment(assignmentId: string) {
  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    throw new AppError('Assignment not found', 404);
  }

  if (!assignment.generatedPaper?.sections?.length) {
    throw new AppError('No generated paper to enrich', 400);
  }

  assignment.set(
    'generatedPaper',
    await ensurePaperHasAnswers(assignment.generatedPaper)
  );
  assignment.markModified('generatedPaper');
  await assignment.save();

  return assignment;
}

export const updateAssignment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const allowed = [
    'title',
    'dueDate',
    'questionTypes',
    'totalQuestions',
    'totalMarks',
    'instructions',
    'fileUrl',
    'inputText',
    'structuredPrompt',
    'generatedPaper',
  ] as const;

  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }

  if (updates.dueDate) {
    updates.dueDate = new Date(updates.dueDate as string);
  }

  const assignment = await Assignment.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!assignment) {
    return next(new AppError('Assignment not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { assignment },
  });
});

export const deleteAssignment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const assignment = await Assignment.findByIdAndDelete(req.params.id);

  if (!assignment) {
    return next(new AppError('Assignment not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

/** Job / generation status for WebSocket polling */
export const getAssignmentStatus = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const assignment = await Assignment.findById(req.params.id).select(
      'status progress jobId errorMessage generatedPaper'
    );

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        assignmentId: assignment._id,
        status: assignment.status,
        progress: assignment.progress,
        jobId: assignment.jobId,
        errorMessage: assignment.errorMessage,
        hasGeneratedPaper: Boolean(assignment.generatedPaper?.sections?.length),
      },
    });
  }
);

/** Fill missing correctAnswer on an existing generated paper (Gemini). */
export const enrichAssignmentAnswers = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const assignment = await enrichAndSaveAssignment(
        assignmentIdParam(req.params.id)
      );
      res.status(200).json({
        status: 'success',
        data: { assignment },
      });
    } catch (error) {
      if (error instanceof AppError) return next(error);
      throw error;
    }
  }
);

export const startGeneration = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    if (!assignment.inputText?.trim()) {
      return next(new AppError('inputText is required to start generation', 400));
    }

    if (['queued', 'processing'].includes(assignment.status)) {
      return next(new AppError('Generation already in progress', 409));
    }

    const job = await enqueueAssignmentGeneration(String(assignment._id));

    assignment.status = 'queued';
    assignment.progress = 0;
    assignment.jobId = job.id ?? undefined;
    assignment.errorMessage = undefined;
    await assignment.save();
    emitAssignmentUpdateFromDoc(assignment);

    res.status(202).json({
      status: 'success',
      message: 'Generation queued',
      data: {
        assignmentId: assignment._id,
        jobId: job.id,
        status: assignment.status,
      },
    });
  }
);

export const downloadAssignmentPdf = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    if (!assignment.generatedPaper?.sections?.length) {
      return next(new AppError('No generated paper found to export', 400));
    }

    const queueEvents = new QueueEvents(ASSIGNMENT_QUEUE_NAME, {
      connection: redisConnection.duplicate(),
    });

    try {
      const job = await enqueueAssignmentPdf(String(assignment._id));
      // Wait until the BullMQ worker finishes generating the PDF.
      try {
        await job.waitUntilFinished(queueEvents, 60000);
      } catch (err) {
        // Sometimes BullMQ event delivery can lag; we still re-fetch from Mongo below.
        console.warn(
          `[Job wait] PDF export job did not finish within timeout: ${String(
            err instanceof Error ? err.message : err
          )}`
        );
      }

      const updated = await Assignment.findById(assignment._id).select(
        'pdfBase64 pdfGeneratedAt'
      );

      if (!updated?.pdfBase64) {
        throw new AppError('PDF generation failed', 500);
      }

      const pdfBuffer = Buffer.from(updated.pdfBase64, 'base64');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="assignment-${assignment._id}.pdf"`
      );
      res.status(200).send(pdfBuffer);
    } finally {
      await queueEvents.close();
    }
  }
);