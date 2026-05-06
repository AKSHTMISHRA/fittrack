import { ExerciseRepository } from '../repositories/exercise.repository';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { CreateExercisePlanInput, CreateExerciseLogInput } from '../validators/exercise.validator';

export class ExerciseService {
  private exerciseRepo: ExerciseRepository;

  constructor() {
    this.exerciseRepo = new ExerciseRepository();
  }

  async createPlan(userId: string, data: CreateExercisePlanInput) {
    return this.exerciseRepo.createPlan(userId, data);
  }

  async getPlans(userId: string) {
    return this.exerciseRepo.findPlansByUser(userId);
  }

  async updatePlan(userId: string, planId: string, data: Partial<CreateExercisePlanInput>) {
    const plan = await this.exerciseRepo.findPlanById(planId);
    if (!plan) throw new NotFoundError('Exercise plan');
    if (plan.userId !== userId) throw new ForbiddenError();
    return this.exerciseRepo.updatePlan(planId, data);
  }

  async deletePlan(userId: string, planId: string) {
    const plan = await this.exerciseRepo.findPlanById(planId);
    if (!plan) throw new NotFoundError('Exercise plan');
    if (plan.userId !== userId) throw new ForbiddenError();
    return this.exerciseRepo.deletePlan(planId);
  }

  async logExercise(userId: string, data: CreateExerciseLogInput) {
    return this.exerciseRepo.createLog(userId, data);
  }

  async getLogsByDate(userId: string, dateStr: string) {
    const date = new Date(dateStr);
    const logs = await this.exerciseRepo.findLogsByUserAndDate(userId, date);
    const totalCaloriesBurned = logs.reduce((sum, log) => sum + log.caloriesBurned, 0);
    const totalDuration = logs.reduce((sum, log) => sum + log.duration, 0);
    return { logs, totalCaloriesBurned, totalDuration };
  }

  async deleteLog(userId: string, logId: string) {
    const log = await this.exerciseRepo.findLogById(logId);
    if (!log) throw new NotFoundError('Exercise log');
    if (log.userId !== userId) throw new ForbiddenError();
    return this.exerciseRepo.deleteLog(logId);
  }

  async getWeeklyStats(userId: string) {
    const raw = await this.exerciseRepo.getWeeklyCaloriesBurned(userId, 7);
    return raw.map((r) => ({
      date: r.date,
      caloriesBurned: r._sum.caloriesBurned ?? 0,
      duration: r._sum.duration ?? 0,
    }));
  }

  async getTodayCaloriesBurned(userId: string) {
    return this.exerciseRepo.getDailyCaloriesBurned(userId, new Date());
  }
}
