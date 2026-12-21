import path from 'node:path';
import compression from 'compression';
import express, { Router } from 'express';
import { ApiError } from '../utils/ApiError.js';

const ONE_YEAR = '1y';

/**
 * Serves the built React app from this server. Optional: switched on by CLIENT_DIST_DIR.
 *
 * It makes a single-service deployment possible, where one URL hosts both the
 * store and the API. In the Docker setup nginx does this job instead.
 *
 * @param {string} distDir Folder produced by `npm run build` in `client/`
 */
export function serveClient(distDir) {
  const root = path.resolve(distDir);
  const router = Router();

  router.use(compression());

  // Vite puts a content hash in every file name under /assets, so browsers may cache them for good.
  router.use(
    '/assets',
    express.static(path.join(root, 'assets'), { immutable: true, maxAge: ONE_YEAR }),
  );
  // A missing asset is a real 404: it must never be answered with index.html below.
  router.use('/assets', (_req, _res, next) => next(ApiError.notFound('File not found')));

  router.use(express.static(root, { index: false }));

  // Any other page URL (/products, /orders/123, ...) is a route inside the React app.
  router.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next(); // unknown API paths stay JSON 404s

    // index.html is never cached, so a new deployment is picked up on the next visit.
    res.sendFile('index.html', { root, headers: { 'Cache-Control': 'no-cache' } });
  });

  return router;
}
