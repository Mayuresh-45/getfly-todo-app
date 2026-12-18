import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the URI provided via environment variables.
 * The connection string (and therefore the target database) is never
 * hardcoded here — it is read from process.env.MONGO_URI.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined. Set it in your environment (.env).');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  // Log only the host/port/database name — never the full connection string,
  // which may contain credentials.
  const { host, port, name } = mongoose.connection;
  console.log(`MongoDB connected: ${host}:${port}/${name}`);

  return mongoose.connection;
}

/**
 * Disconnect from MongoDB gracefully. Safe to call even if never connected.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();
  console.log('MongoDB disconnected');
}

export default connectDB;
