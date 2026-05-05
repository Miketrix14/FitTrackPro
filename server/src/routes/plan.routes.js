import { Router } from 'express';
import { getWeeklyPlan } from '../controllers/plan.controller.js';
import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/patient/:id/weekly', authorizeRole(['ADMIN', 'PATIENT']), getWeeklyPlan);

export default router;
