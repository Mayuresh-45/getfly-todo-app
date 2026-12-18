import 'dotenv/config';

import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { validateEnv } from './config/validateEnv.js';

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    // Fail fast if the JWT configuration is unsafe, before serving traffic.
    validateEnv();

    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received, shutting down gracefully`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

start();
