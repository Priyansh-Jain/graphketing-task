import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../../src/config/db.js';

/**
 * Connects a test file to the in-memory database (started in globalSetup.js)
 * and gives every test a clean slate.
 *
 * Call it once at the top of a test file: `useTestDatabase();`
 */
export function useTestDatabase() {
  beforeAll(async () => {
    await connectDatabase();
    // Wait for every model's indexes: the tests rely on the unique ones.
    await Promise.all(Object.values(mongoose.models).map((Model) => Model.init()));
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });

  afterAll(disconnectDatabase);
}
