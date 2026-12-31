import express from 'express';
import { env } from './config/env.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    service: 'ambra-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

export default app;
