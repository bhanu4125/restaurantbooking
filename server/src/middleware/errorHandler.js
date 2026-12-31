import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';

export const notFound = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, { code: 'ROUTE_NOT_FOUND' }));
};

const fromZodError = (error) => new AppError('Validation failed', 400, {
  code: 'VALIDATION_ERROR',
  errors: error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  })),
});

const normalizeError = (error) => {
  if (error instanceof AppError) {
    return error;
  }

  if (error?.name === 'ZodError' || Array.isArray(error?.issues)) {
    return fromZodError(error);
  }

  // Mongoose: invalid ObjectId or failed cast
  if (error?.name === 'CastError') {
    return new AppError(`Invalid value for "${error.path}"`, 400, { code: 'INVALID_FIELD_VALUE' });
  }

  // Mongoose: schema validation
  if (error?.name === 'ValidationError' && error.errors) {
    return new AppError('Validation failed', 400, {
      code: 'VALIDATION_ERROR',
      errors: Object.values(error.errors).map((entry) => ({
        field: entry.path,
        message: entry.message,
      })),
    });
  }

  // MongoDB: unique index violation
  if (error?.name === 'MongoServerError' && error.code === 11000) {
    const fields = Object.keys(error.keyValue || error.keyPattern || {});
    return new AppError(
      fields.length ? `A record with this ${fields.join(', ')} already exists` : 'Duplicate record',
      409,
      {
        code: 'DUPLICATE_RESOURCE',
        errors: fields.map((field) => ({ field, message: `${field} is already in use` })),
      },
    );
  }

  if (error?.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token. Please sign in again.', 401, { code: 'INVALID_TOKEN' });
  }

  if (error?.name === 'TokenExpiredError') {
    return new AppError('Your session has expired. Please sign in again.', 401, { code: 'TOKEN_EXPIRED' });
  }

  // body-parser errors
  if (error?.type === 'entity.parse.failed') {
    return new AppError('Malformed JSON in request body', 400, { code: 'INVALID_JSON' });
  }

  if (error?.type === 'entity.too.large') {
    return new AppError('Request payload is too large', 413, { code: 'PAYLOAD_TOO_LARGE' });
  }

  // Errors that already carry a status (e.g. CORS rejections)
  const rawStatus = error?.statusCode ?? error?.status;
  if (Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600) {
    const statusCode = rawStatus;
    const message = error?.expose === false && env.isProd
      ? 'Request could not be processed'
      : error.message || 'Request failed';
    return new AppError(message, statusCode);
  }

  return new AppError(
    env.isProd ? 'Something went wrong on our side. Please try again.' : (error?.message || 'Internal server error'),
    500,
    { cause: error },
  );
};

/**
 * Global Express error handler. Must keep four arguments so Express
 * recognizes it as error-handling middleware.
 */
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const normalized = normalizeError(error);
  const { statusCode } = normalized;

  if (statusCode >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, error);
  }

  const body = {
    status: normalized.status,
    message: normalized.message,
  };

  if (normalized.code) {
    body.code = normalized.code;
  }

  if (normalized.errors?.length) {
    body.errors = normalized.errors;
  }

  if (!env.isProd && statusCode >= 500 && error?.stack) {
    body.stack = error.stack;
  }

  return res.status(statusCode).json(body);
};
