import { MongoMemoryReplSet } from 'mongodb-memory-server';

/**
 * Runs once before all test files: starts one in-memory MongoDB for the whole run.
 * A replica set is used (not a standalone server) because orders rely on transactions.
 */
export default async function globalSetup() {
  const replicaSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    // Generous start-up allowance for slow CI machines.
    instanceOpts: [{ launchTimeout: 60_000 }],
  });

  process.env.MONGODB_URI = replicaSet.getUri('mini-store-test');
  globalThis.__MONGO_REPLICA_SET__ = replicaSet; // read by globalTeardown.js
}
