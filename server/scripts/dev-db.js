import { mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

/**
 * Starts a local single-node MongoDB replica set for development, with no
 * Docker or system-wide MongoDB install needed (`npm run db:dev`).
 *
 * The MongoDB binary is downloaded on the first run. Data is kept in
 * `~/.cache/mini-store/mongo-data`, so it survives restarts. It lives outside
 * the project on purpose: database files must not sit in a folder that a
 * sync tool (iCloud, Dropbox, OneDrive) might be watching.
 */
const PORT = 27017;
const REPLICA_SET_NAME = 'rs0';
const DATA_DIR = path.join(os.homedir(), '.cache', 'mini-store', 'mongo-data');

mkdirSync(DATA_DIR, { recursive: true });

const replicaSet = await MongoMemoryReplSet.create({
  replSet: { name: REPLICA_SET_NAME, count: 1, storageEngine: 'wiredTiger' },
  instanceOpts: [{ port: PORT, dbPath: DATA_DIR }],
});

console.log(`MongoDB replica set "${REPLICA_SET_NAME}" is running on port ${PORT}.`);
console.log(`Data directory: ${DATA_DIR}`);
console.log(`MONGODB_URI=mongodb://127.0.0.1:${PORT}/mini-store?replicaSet=${REPLICA_SET_NAME}`);
console.log('Press Ctrl+C to stop.');

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await replicaSet.stop({ doCleanup: false });
    process.exit(0);
  });
}
