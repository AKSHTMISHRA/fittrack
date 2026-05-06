import { Router } from 'express';
import {
  createPlan, getPlans, updatePlan, deletePlan,
  logExercise, getExerciseLogs, deleteExerciseLog, getWeeklyExerciseStats,
} from '../controllers/exercise.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createExercisePlanSchema, createExerciseLogSchema } from '../validators/exercise.validator';

const router = Router();

router.use(authenticate);

router.post('/plan', validate(createExercisePlanSchema), createPlan);
router.get('/plan', getPlans);
router.patch('/plan/:id', updatePlan);
router.delete('/plan/:id', deletePlan);

router.post('/log', validate(createExerciseLogSchema), logExercise);
router.get('/log', getExerciseLogs);
router.delete('/log/:id', deleteExerciseLog);

router.get('/stats/weekly', getWeeklyExerciseStats);

export default router;
