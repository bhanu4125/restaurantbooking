import { createServer } from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB, registerGracefulShutdown } from './config/db.js';
import { closeSocket, initSocket } from './realtime/socket.js';

const startServer = async () => {
  try {
    await connectDB();

    const server = createServer(app);
    initSocket(server);

    await new Promise((resolve, reject) => {
      const onError = (error) => reject(error);
      server.once('error', onError);
      server.listen(env.port, () => {
        server.off('error', onError);
        console.log(`AMBRA API listening on http://localhost:${env.port} (${env.nodeEnv})`);
        resolve();
      });
    });

    registerGracefulShutdown(server, {
      beforeShutdown: () => closeSocket(),
    });

    return server;
  } catch (error) {
    console.error(`Failed to start AMBRA API: ${error.message}`);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
};

const server = await startServer();

export default server;
