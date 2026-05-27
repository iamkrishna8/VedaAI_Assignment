import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import Assignment, { AssignmentDocument } from '../models/assignment.model';
import { AssignmentUpdatePayload } from '../types/socket.types';

const ROOM_PREFIX = 'assignment:';

export const assignmentRoom = (assignmentId: string): string =>
  `${ROOM_PREFIX}${assignmentId}`;

let io: Server | null = null;

export const buildAssignmentUpdatePayload = (
  assignment: Pick<
    AssignmentDocument,
    '_id' | 'status' | 'progress' | 'jobId' | 'errorMessage' | 'generatedPaper'
  >
): AssignmentUpdatePayload => {
  const hasPaper = Boolean(assignment.generatedPaper?.sections?.length);
  const payload: AssignmentUpdatePayload = {
    assignmentId: String(assignment._id),
    status: assignment.status,
    progress: assignment.progress ?? 0,
    jobId: assignment.jobId,
    errorMessage: assignment.errorMessage,
    hasGeneratedPaper: hasPaper,
  };

  if (assignment.status === 'completed' && hasPaper) {
    payload.generatedPaper = assignment.generatedPaper;
  }

  return payload;
};

export const initAssignmentSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN?.trim() || true,
      methods: ['GET', 'POST'],
    },
    path: '/socket.io',
  });

  io.on('connection', (socket: Socket) => {
    console.log(`WebSocket connected: ${socket.id}`);

    socket.on('subscribe:assignment', async (data: { assignmentId?: string }) => {
      const assignmentId = data?.assignmentId?.trim();
      if (!assignmentId) {
        socket.emit('assignment:error', { message: 'assignmentId is required' });
        return;
      }

      await socket.join(assignmentRoom(assignmentId));

      const assignment = await Assignment.findById(assignmentId).select(
        'status progress jobId errorMessage generatedPaper'
      );

      if (!assignment) {
        socket.emit('assignment:error', {
          assignmentId,
          message: 'Assignment not found',
        });
        return;
      }

      socket.emit('assignment:update', buildAssignmentUpdatePayload(assignment));
    });

    socket.on('unsubscribe:assignment', (data: { assignmentId?: string }) => {
      const assignmentId = data?.assignmentId?.trim();
      if (assignmentId) {
        void socket.leave(assignmentRoom(assignmentId));
      }
    });

    socket.on('disconnect', () => {
      console.log(`WebSocket disconnected: ${socket.id}`);
    });
  });

  console.log('WebSocket server ready (subscribe:assignment)');
  return io;
};

const emitAssignmentUpdate = (payload: AssignmentUpdatePayload): void => {
  if (!io) return;
  io.to(assignmentRoom(payload.assignmentId)).emit('assignment:update', payload);
};

export const emitAssignmentUpdateFromDoc = (
  assignment: Pick<
    AssignmentDocument,
    '_id' | 'status' | 'progress' | 'jobId' | 'errorMessage' | 'generatedPaper'
  >
): void => {
  emitAssignmentUpdate(buildAssignmentUpdatePayload(assignment));
};
