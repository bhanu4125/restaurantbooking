import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB, registerGracefulShutdown } from './config/db.js';

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      console.log(`AMBRA API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    registerGracefulShutdown(server);

    return server;
  } catch (error) {
    console.error(`Failed to start AMBRA API: ${error.message}`);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
};

const server = await startServer();

export default server;
