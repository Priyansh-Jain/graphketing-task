import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { notFound } from '../src/middlewares/notFound.js';
import { serveClient } from '../src/middlewares/serveClient.js';

/** A stand-in for `client/dist`: one page and one hashed asset. */
function createFakeBuild() {
  const distDir = mkdtempSync(path.join(os.tmpdir(), 'mini-store-dist-'));
  mkdirSync(path.join(distDir, 'assets'));
  writeFileSync(path.join(distDir, 'index.html'), '<div id="root"></div>');
  writeFileSync(path.join(distDir, 'assets', 'index-abc123.js'), 'console.log("app")');
  return distDir;
}

describe('serveClient', () => {
  let distDir;
  let app;

  beforeAll(() => {
    distDir = createFakeBuild();
    app = express().use(serveClient(distDir)).use(notFound).use(errorHandler);
  });

  afterAll(() => rmSync(distDir, { recursive: true, force: true }));

  it('answers any page URL with the React app, uncached', async () => {
    const response = await request(app).get('/orders/123').expect(200);

    expect(response.text).toContain('<div id="root">');
    expect(response.headers['cache-control']).toBe('no-cache');
  });

  it('serves hashed assets with a long cache lifetime', async () => {
    const response = await request(app).get('/assets/index-abc123.js').expect(200);

    expect(response.headers['cache-control']).toBe('public, max-age=31536000, immutable');
  });

  it('answers a missing asset with 404, not with the app', async () => {
    const response = await request(app).get('/assets/index-old999.js').expect(404);

    expect(response.body).toEqual({ success: false, message: 'File not found' });
  });

  it('leaves unknown API paths to the JSON 404 handler', async () => {
    const response = await request(app).get('/api/nope').expect(404);

    expect(response.body.success).toBe(false);
  });
});
