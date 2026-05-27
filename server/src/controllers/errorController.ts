import { ErrorRequestHandler, Response } from 'express';
import { AppError } from '../utils/appError';
import {
  MongoDuplicateKeyError,
  MongooseCastError,
  MongooseValidationError,
  OperationalError,
} from '../types/errors';

const handleCastErrorDB = (err: MongooseCastError): AppError => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new AppError(message, 400);
};

const handleDuplicateFieldsDB = (err: MongoDuplicateKeyError): AppError => {
  const field = Object.keys(err.keyValue || {})[0];
  const value = err.keyValue?.[field];
  const message = field
    ? `Duplicate value for "${field}": ${value}. Please use another value.`
    : 'Duplicate field value. Please use another value.';
  return new AppError(message, 400);
};

const handleValidationErrorDB = (err: MongooseValidationError): AppError => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new AppError(message, 400);
};

const sendErrorDev = (err: OperationalError, res: Response): void => {
  if (res.headersSent) return;

  res.status(err.statusCode ?? 500).json({
    status: err.status,
    message: err.message,
    error: err,
    stack: err.stack,
  });
};

const sendErrorProd = (err: OperationalError, res: Response): void => {
  if (res.headersSent) return;

  if (err.isOperational) {
    res.status(err.statusCode ?? 500).json({
      status: err.status,
      message: err.message,
    });
    return;
  }

  console.error('ERROR', err);
  res.status(500).json({
    status: 'error',
    message: 'Something went wrong',
  });
};

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const operationalErr = err as OperationalError;
  operationalErr.statusCode = operationalErr.statusCode ?? 500;
  operationalErr.status = operationalErr.status ?? 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(operationalErr, res);
    return;
  }

  let error: OperationalError = {
    ...operationalErr,
    message: operationalErr.message,
    name: operationalErr.name,
  };

  if (error.name === 'CastError') {
    error = handleCastErrorDB(error as MongooseCastError);
  }
  if ((error as MongoDuplicateKeyError).code === 11000) {
    error = handleDuplicateFieldsDB(error as MongoDuplicateKeyError);
  }
  if (error.name === 'ValidationError') {
    error = handleValidationErrorDB(error as MongooseValidationError);
  }

  sendErrorProd(error, res);
};

export default globalErrorHandler;
