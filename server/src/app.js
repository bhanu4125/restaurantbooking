import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { apiLimiter, cookieMiddleware, corsMiddleware, securityHeaders } from './middleware/security.js';
import apiRouter from './routes/index.js';

const app = express();

// Behind a reverse proxy (Render, Railway, Nginx) so rate limiting sees real client IPs.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security & parsing middleware — order matters.
app.use(securityHeaders());
app.use(corsMiddleware());
app.use(cookieMiddleware());
app.use(requestLogger());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(sanitizeRequest());

// Broad API rate limit.
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    service: 'ambra-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Feature routes.
app.use('/api', apiRouter);

// 404 for unmatched routes, then the single global error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
