import { Router } from 'express';
import { addMeasurement, adminStats, getMeasurements, getProgressSummary } from '../controllers/stats.controller.js';
import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/admin/overview', authorizeRole(['ADMIN']), adminStats);
router.get('/patients/:id/measurements', getMeasurements);
router.post('/patients/:id/measurements', addMeasurement);
router.get('/patients/:id/progress-summary', getProgressSummary);

export default router;
