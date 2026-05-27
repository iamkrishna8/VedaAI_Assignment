/**
 * End-to-end: create assignment → subscribe via WebSocket → generate → receive updates.
 * Run: npx tsx scripts/test-ws-generation.ts
 */
import { io } from 'socket.io-client';

const API = 'http://localhost:4000/api/v1/assignments';
const WS_URL = process.env.WS_URL ?? 'http://localhost:4000';

const main = async (): Promise<void> => {
  const body = {
    title: 'WebSocket Test Paper',
    dueDate: '2026-06-20',
    questionTypes: ['mcq'],
    totalQuestions: 3,
    totalMarks: 10,
    inputText: 'Motion and force for class 9',
  };

  const created = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = (await created.json()) as {
    data: { assignment: { _id: string } };
  };
  const assignmentId = json.data.assignment._id;
  console.log('Created assignment:', assignmentId);

  const socket = io(WS_URL, { transports: ['websocket', 'polling'] });

  const done = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('WebSocket timeout (90s)')), 90_000);

    socket.on('assignment:update', (data: {
      status: string;
      progress: number;
      hasGeneratedPaper: boolean;
      generatedPaper?: { sections: unknown[] };
      errorMessage?: string;
    }) => {
      console.log(
        `[WS] status=${data.status} progress=${data.progress} hasPaper=${data.hasGeneratedPaper}`
      );

      if (data.status === 'completed') {
        const sections = data.generatedPaper?.sections?.length ?? 0;
        console.log(`SUCCESS: paper ready with ${sections} section(s)`);
        clearTimeout(timeout);
        socket.disconnect();
        resolve();
      }

      if (data.status === 'failed') {
        clearTimeout(timeout);
        socket.disconnect();
        reject(new Error(data.errorMessage ?? 'Generation failed'));
      }
    });

    socket.on('assignment:error', (err: { message: string }) => {
      clearTimeout(timeout);
      socket.disconnect();
      reject(new Error(err.message));
    });

    socket.on('connect_error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });

  await new Promise<void>((resolve, reject) => {
    socket.once('connect', () => {
      console.log('WebSocket connected');
      resolve();
    });
    socket.once('connect_error', reject);
  });

  socket.emit('subscribe:assignment', { assignmentId });

  const gen = await fetch(`${API}/${assignmentId}/generate`, { method: 'POST' });
  console.log('Generate queued:', gen.status);

  await done;
  console.log('WebSocket test passed');
};

main().catch((e) => {
  console.error('FAILED:', e.message ?? e);
  process.exit(1);
});
