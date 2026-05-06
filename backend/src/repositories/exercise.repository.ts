import { PrismaClient, ExercisePlan, ExerciseLog } from '@prisma/client';
import { prisma } from './prisma.client';
import { CreateExercisePlanInput, CreateExerciseLogInput } from '../validators/exercise.validator';

export class ExerciseRepository {
  private db: PrismaClient;

  constructor() {
    this.db = prisma;
  }

  async createPlan(userId: string, data: CreateExercisePlanInput): Promise<ExercisePlan> {
    return this.db.exercisePlan.create({ data: { userId, ...data } });
  }

  async findPlanById(id: string): Promise<ExercisePlan | null> {
    return this.db.exercisePlan.findUnique({ where: { id } });
  }

  async findPlansByUser(userId: string): Promise<ExercisePlan[]> {
    return this.db.exercisePlan.findMany({
      where: { userId },
      orderBy: [
        { dayOfWeek: 'asc' },
        { createdAt: 'asc' },
      ],
    });
  }

  async updatePlan(id: string, data: Partial<CreateExercisePlanInput>): Promise<ExercisePlan> {
    return this.db.exercisePlan.update({ where: { id }, data });
  }

  async deletePlan(id: string): Promise<ExercisePlan> {
    return this.db.exercisePlan.delete({ where: { id } });
  }

  async createLog(userId: string, data: CreateExerciseLogInput): Promise<ExerciseLog> {
    const date = new Date(data.date);
    return this.db.exerciseLog.create({ data: { userId, ...data, date } });
  }

  async findLogById(id: string): Promise<ExerciseLog | null> {
    return this.db.exerciseLog.findUnique({ where: { id } });
  }

  async findLogsByUserAndDate(userId: string, date: Date): Promise<ExerciseLog[]> {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return this.db.exerciseLog.findMany({
      where: { userId, date: { gte: start, lte: end } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findLogsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<ExerciseLog[]> {
    return this.db.exerciseLog.findMany({
      where: { userId, date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' },
    });
  }

  async deleteLog(id: string): Promise<ExerciseLog> {
    return this.db.exerciseLog.delete({ where: { id } });
  }

  async getDailyCaloriesBurned(userId: string, date: Date): Promise<number> {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const result = await this.db.exerciseLog.aggregate({
      where: { userId, date: { gte: start, lte: end } },
      _sum: { caloriesBurned: true, duration: true },
    });

    return result._sum.caloriesBurned ?? 0;
  }

  async getWeeklyCaloriesBurned(userId: string, days = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days + 1);
    since.setHours(0, 0, 0, 0);

    return this.db.exerciseLog.groupBy({
      by: ['date'],
      where: { userId, date: { gte: since } },
      _sum: { caloriesBurned: true, duration: true },
      orderBy: { date: 'asc' },
    });
  }
}
