import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';

import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
// Import models so their schemas are registered at startup.
import './models/User.js';
import './models/Task.js';

// The Express application is built here and exported on its own, with no
// database connection and no network listener. `server.js` wires it to
// MongoDB and a port, while the test suite can mount it directly.
const app = express();

// Allowed browser origins. Comma-separated in CLIENT_ORIGIN so several dev
// origins (e.g. 127.0.0.1 and localhost) can be listed. Never a wildcard.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// The API authenticates with a Bearer token in the Authorization header rather
// than cookies, so credentials are intentionally left disabled. The allowed
// origin is still an explicit allow-list instead of "*".
app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  })
);

app.use(express.json());

/**
 * Health endpoint. Reports real application + database connectivity.
 * Returns 503 when the database is not connected so callers can react.
 */
app.get('/api/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const dbState = mongoose.connection.readyState;
  const dbConnected = dbState === 1;

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: {
      connected: dbConnected,
      state: dbStates[dbState] || 'unknown',
      name: dbConnected ? mongoose.connection.name : null,
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Unknown routes -> 404, then the centralized error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
export { app };
