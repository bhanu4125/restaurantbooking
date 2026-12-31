import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

const STATE_NAMES = ['disconnected', 'connected', 'connecting', 'disconnecting'];
const SHUTDOWN_TIMEOUT_MS = 10_000;

let listenersAttached = false;
let isShuttingDown = false;

const wait = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

export const getConnectionState = () => STATE_NAMES[mongoose.connection.readyState] || 'unknown';

const attachConnectionListeners = () => {
  const { connection } = mongoose;

  connection.on('connected', () => {
    console.log(`MongoDB connected → ${connection.host}:${connection.port}/${connection.name}`);
  });

  connection.on('error', (error) => {
    console.error(`MongoDB connection error: ${error.message}`);
  });

  connection.on('disconnected', () => {
    if (!isShuttingDown) {
      console.warn('MongoDB disconnected — the driver will keep trying to reconnect');
    }
  });

  connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
  });
};

/**
 * Connect to MongoDB with exponential-backoff retries.
 * Safe to call once at boot; throws after the final failed attempt.
 */
export async function connectDB({ retries = 5, baseDelayMs = 1000, maxDelayMs = 10_000 } = {}) {
  if (!listenersAttached) {
    attachConnectionListeners();
    listenersAttached = true;
  }

  isShuttingDown = false;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
        autoIndex: !env.isProd,
      });
      return mongoose.connection;
    } catch (error) {
      const isFinalAttempt = attempt === retries;
      console.error(`MongoDB connection attempt ${attempt}/${retries} failed: ${error.message}`);

      if (isFinalAttempt) {
        throw error;
      }

      const delay = Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
      console.warn(`Retrying MongoDB connection in ${delay}ms...`);
      await wait(delay);
    }
  }

  return mongoose.connection;
}

/**
 * Close the MongoDB connection if it is open.
 */
export async function disconnectDB() {
  isShuttingDown = true;

  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();
  console.log('MongoDB connection closed');
}

/**
 * Wire SIGINT / SIGTERM / fatal process errors to a single, idempotent
 * shutdown sequence: stop accepting HTTP traffic → run optional cleanup →
 * close MongoDB → exit. Forces exit if cleanup hangs past the timeout.
 */
export function registerGracefulShutdown(server, { onShutdown, beforeShutdown } = {}) {
  let shuttingDown = false;

  const shutdown = async (signal, exitCode = 0) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    isShuttingDown = true;
    console.log(`\n${signal} received — shutting down gracefully...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out — forcing exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref?.();

    try {
      // Stop realtime transports first so open WebSockets do not hold the HTTP
      // server open while it drains.
      if (typeof beforeShutdown === 'function') {
        await beforeShutdown();
      }

      if (server?.listening) {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
        console.log('HTTP server closed');
      }

      if (typeof onShutdown === 'function') {
        await onShutdown();
      }

      await disconnectDB();
      clearTimeout(forceExitTimer);
      process.exit(exitCode);
    } catch (error) {
      console.error(`Error during shutdown: ${error.message}`);
      clearTimeout(forceExitTimer);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
    shutdown('unhandledRejection', 1);
  });
  process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    shutdown('uncaughtException', 1);
  });

  return shutdown;
}
