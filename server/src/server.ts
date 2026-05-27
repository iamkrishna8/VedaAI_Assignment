import http from 'http';
import './env';
import app from './app';
import connectMongoDB from './config/db';
import './config/redis';
import { validateEnv } from './config/validateEnv';
import { initAssignmentSocket } from './socket/assignment.socket';
import { startAssignmentWorker } from './workers/assignment.worker';

const PORT = Number(process.env.PORT) || 4000;

const startServer = async (): Promise<void> => {
  validateEnv();
  await connectMongoDB();
  startAssignmentWorker();

  const httpServer = http.createServer(app);
  initAssignmentSocket(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`WebSocket: ws://localhost:${PORT} (event: subscribe:assignment)`);
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} received — shutting down`);
    httpServer.close(() => process.exit(0));
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
