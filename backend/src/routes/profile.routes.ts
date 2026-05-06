import { Router } from 'express';
import {
  getProfile, updateProfile, logWeight, getWeightHistory, getGoalProgress,
} from '../controllers/profile.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { updateProfileSchema, logWeightSchema } from '../validators/profile.validator';

const router = Router();

router.use(authenticate);

router.get('/', getProfile);
router.patch('/', validate(updateProfileSchema), updateProfile);
router.post('/weight', validate(logWeightSchema), logWeight);
router.get('/weight-history', getWeightHistory);
router.get('/goal-progress', getGoalProgress);

export default router;
