import { Router } from 'express';
import {
  addFoodEntry, getFoodEntries, deleteFoodEntry, getWeeklyFoodStats, getTodayFoodStats,
} from '../controllers/food.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createFoodEntrySchema, getFoodEntriesSchema } from '../validators/food.validator';

const router = Router();

router.use(authenticate);

router.post('/', validate(createFoodEntrySchema), addFoodEntry);
router.get('/', validate(getFoodEntriesSchema), getFoodEntries);
router.delete('/:id', deleteFoodEntry);
router.get('/stats/weekly', getWeeklyFoodStats);
router.get('/stats/today', getTodayFoodStats);

export default router;
