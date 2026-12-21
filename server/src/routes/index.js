import { Router } from 'express';

/** Mounts every feature router under `/api`. */
const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});

export default router;
