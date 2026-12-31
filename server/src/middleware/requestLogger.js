import morgan from 'morgan';
import { env } from '../config/env.js';

const LOG_FORMAT = env.isProd
  ? 'combined'
  : ':method :url :status :res[content-length] - :response-time ms';

/**
 * HTTP request logger — verbose in development, Apache combined in production,
 * silent while running tests.
 */
export const requestLogger = () => morgan(LOG_FORMAT, {
  skip: () => env.isTest,
});
