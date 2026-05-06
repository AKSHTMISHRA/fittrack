import { Router } from 'express';
import { getDashboard, getWeeklyAnalytics } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboard);
router.get('/weekly', getWeeklyAnalytics);

export default router;
