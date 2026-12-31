/**
 * Operational application error with an HTTP status code.
 * Anything thrown that is an instance of AppError is safe to expose to clients.
 */
export default class AppError extends Error {
  constructor(message, statusCode = 500, { code, errors, cause } = {}) {
    super(message, cause ? { cause } : undefined);

    this.name = 'AppError';
    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    if (code) {
      this.code = code;
    }

    if (errors) {
      this.errors = errors;
    }

    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message = 'Bad request', options) {
    return new AppError(message, 400, options);
  }

  static unauthorized(message = 'Not authorized', options) {
    return new AppError(message, 401, options);
  }

  static forbidden(message = 'Forbidden', options) {
    return new AppError(message, 403, options);
  }

  static notFound(message = 'Resource not found', options) {
    return new AppError(message, 404, options);
  }

  static conflict(message = 'Resource already exists', options) {
    return new AppError(message, 409, options);
  }

  static unprocessable(message = 'Unprocessable request', options) {
    return new AppError(message, 422, options);
  }
}
