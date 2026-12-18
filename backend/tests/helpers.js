import mongoose from 'mongoose';

// The suite runs ONLY against an isolated database whose name ends in "_test".
// This guard makes it impossible to point the tests at the production
// application database (`getfly_taskflow`) or any other live database.
const FORBIDDEN_NAMES = new Set([
  'getfly_taskflow',
  'latest',
  'admin',
  'config',
  'local',
]);

export const DEFAULT_TEST_DB_NAME = 'getfly_taskflow_test';

/**
 * Resolve the test Mongo URI and assert that it targets an isolated database.
 * Throws (rather than silently continuing) when the name is unsafe.
 */
export function resolveTestMongoUri() {
  const uri =
    process.env.TEST_MONGO_URI ||
    `mongodb://127.0.0.1:27017/${DEFAULT_TEST_DB_NAME}`;

  const dbName = new URL(uri).pathname.replace(/^\//, '');

  if (!dbName || !dbName.endsWith('_test') || FORBIDDEN_NAMES.has(dbName)) {
    throw new Error(
      `Refusing to run tests against database "${dbName}". ` +
        'The test database name must end with "_test" and must not be a live database.'
    );
  }

  return uri;
}

export async function connectTestDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(resolveTestMongoUri(), {
    serverSelectionTimeoutMS: 8000,
  });
}

export async function clearTestDB() {
  const { collections } = mongoose.connection;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function disconnectTestDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}
