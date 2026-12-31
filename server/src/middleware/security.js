import cookieParser from 'cookie-parser';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from '../config/env.js';

const configuredOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const developmentOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

export const allowedOrigins = env.isProd
  ? configuredOrigins
  : [...new Set([...configuredOrigins, ...developmentOrigins])];

const corsOrigin = (origin, callback) => {
  // Same-origin requests, curl, and server-to-server calls send no Origin header.
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  const error = new Error(`Origin ${origin} is not allowed by CORS`);
  error.statusCode = 403;
  return callback(error);
};

export const corsOptions = {
  origin: corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86_400,
};

export const securityHeaders = () => helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

export const corsMiddleware = () => cors(corsOptions);

export const cookieMiddleware = () => cookieParser();

const rateLimitResponse = (message) => (_req, res) => {
  res.status(429).json({ status: 'fail', message });
};

/**
 * Broad safety net for every /api route.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitResponse('Too many requests from this IP. Please try again in a few minutes.'),
});

/**
 * Tight limiter for credential endpoints (login / register).
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: rateLimitResponse('Too many authentication attempts. Please try again in 15 minutes.'),
});
