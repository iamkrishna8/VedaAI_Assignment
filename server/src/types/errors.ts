export interface OperationalError extends Error {
  statusCode?: number;
  status?: string;
  isOperational?: boolean;
}

export interface MongoDuplicateKeyError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export interface MongooseCastError extends Error {
  path?: string;
  value?: unknown;
}

export interface MongooseValidationError extends Error {
  errors: Record<string, { message: string }>;
}
