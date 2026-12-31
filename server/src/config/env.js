import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');

// Always resolve `server/.env` regardless of the directory the process starts in.
dotenv.config({ path: path.join(serverRoot, '.env') });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required when NODE_ENV=production');
}

export const env = Object.freeze({
  nodeEnv,
  port: toInt(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ambra',
  jwtSecret: process.env.JWT_SECRET || 'ambra-local-development-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieExpiresDays: toInt(process.env.COOKIE_EXPIRES_DAYS, 7),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 600),
  authRateLimitMax: toInt(process.env.AUTH_RATE_LIMIT_MAX, 20),
  isProd: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  seed: {
    adminName: process.env.SEED_ADMIN_NAME || 'Amara Bellucci',
    adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@ambra.restaurant',
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'AmbraAdmin@2026',
    hostName: process.env.SEED_HOST_NAME || 'Julian Moreau',
    hostEmail: process.env.SEED_HOST_EMAIL || 'host@ambra.restaurant',
    hostPassword: process.env.SEED_HOST_PASSWORD || 'AmbraHost@2026',
    guestName: process.env.SEED_GUEST_NAME || 'Ava Sinclair',
    guestEmail: process.env.SEED_GUEST_EMAIL || 'guest@ambra.restaurant',
    guestPassword: process.env.SEED_GUEST_PASSWORD || 'AmbraGuest@2026',
  },
});

export default env;
