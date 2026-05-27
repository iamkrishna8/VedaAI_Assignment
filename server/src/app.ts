import express, { Application } from 'express';
import cors from 'cors';
import { ASSIGNMENTS_BASE } from './constants/api';
import globalErrorHandler from './controllers/errorController';
import assignmentRoutes from './routes/assignment.routes';
import { AppError } from './utils/appError';

const app: Application = express();

const corsOrigin = process.env.CORS_ORIGIN?.trim();
app.use(
  cors({
    origin: corsOrigin || true,
    credentials: Boolean(corsOrigin),
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    message: 'VedaAi API is running',
    baseUrl: '/api/v1',
    assignments: ASSIGNMENTS_BASE,
    websocket: {
      url: `http://localhost:${process.env.PORT || 4000}`,
      subscribe: 'subscribe:assignment',
      event: 'assignment:update',
    },
  });
});

app.use(ASSIGNMENTS_BASE, assignmentRoutes);

app.all('/{*splat}', (req, _res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

app.use(globalErrorHandler);
export default app;
