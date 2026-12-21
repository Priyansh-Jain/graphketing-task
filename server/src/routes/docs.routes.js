import { existsSync, readFileSync } from 'node:fs';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';

/**
 * GET /api/docs: the API reference as an interactive page (Swagger UI).
 * The page is generated from `docs/openapi.yaml` at the root of the repository.
 */
const SPEC_FILE = new URL('../../../docs/openapi.yaml', import.meta.url);

const router = Router();

// The reference is a convenience: if the file was not deployed, the API still runs without it.
if (existsSync(SPEC_FILE)) {
  const spec = parse(readFileSync(SPEC_FILE, 'utf8'));
  router.use('/', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'Mini Store API' }));
}

export default router;
