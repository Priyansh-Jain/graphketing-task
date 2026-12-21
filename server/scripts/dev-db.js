import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

/**
 * Starts a local single-node MongoDB replica set for development, with no
 * Docker or system-wide MongoDB install needed (`npm run db:dev`).
 * The MongoDB binary is downloaded on the first run, and data is kept in
 * `server/.mongo-data` so it survives restarts.
 */
const PORT = 27017;
const REPLICA_SET_NAME = 'rs0';
const DATA_DIR = fileURLToPath(new URL('../.mongo-data', import.meta.url));

mkdirSync(DATA_DIR, { recursive: true });

const replicaSet = await MongoMemoryReplSet.create({
  replSet: { name: REPLICA_SET_NAME, count: 1, storageEngine: 'wiredTiger' },
  instanceOpts: [{ port: PORT, dbPath: DATA_DIR }],
});

console.log(`MongoDB replica set "${REPLICA_SET_NAME}" is running on port ${PORT}.`);
console.log(`MONGODB_URI=mongodb://127.0.0.1:${PORT}/mini-store?replicaSet=${REPLICA_SET_NAME}`);
console.log('Press Ctrl+C to stop.');

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await replicaSet.stop({ doCleanup: false });
    process.exit(0);
  });
}
