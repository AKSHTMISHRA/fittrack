import { PrismaClient, FoodEntry } from '@prisma/client';
import { prisma } from './prisma.client';
import { CreateFoodEntryInput } from '../validators/food.validator';

export class FoodRepository {
  private db: PrismaClient;

  constructor() {
    this.db = prisma;
  }

  async create(userId: string, data: CreateFoodEntryInput): Promise<FoodEntry> {
    const date = new Date(data.date);
    return this.db.foodEntry.create({
      data: { userId, ...data, date },
    });
  }

  async findById(id: string): Promise<FoodEntry | null> {
    return this.db.foodEntry.findUnique({ where: { id } });
  }

  async findByUserAndDate(userId: string, date: Date): Promise<FoodEntry[]> {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return this.db.foodEntry.findMany({
      where: { userId, date: { gte: start, lte: end } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByDateRange(userId: string, startDate: Date, endDate: Date): Promise<FoodEntry[]> {
    return this.db.foodEntry.findMany({
      where: { userId, date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' },
    });
  }

  async delete(id: string): Promise<FoodEntry> {
    return this.db.foodEntry.delete({ where: { id } });
  }

  async getDailyTotals(userId: string, date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const result = await this.db.foodEntry.aggregate({
      where: { userId, date: { gte: start, lte: end } },
      _sum: { calories: true, protein: true, carbs: true, fat: true },
      _count: true,
    });

    return {
      calories: result._sum.calories ?? 0,
      protein: result._sum.protein ?? 0,
      carbs: result._sum.carbs ?? 0,
      fat: result._sum.fat ?? 0,
      count: result._count,
    };
  }

  async getWeeklyTotals(userId: string, days = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days + 1);
    since.setHours(0, 0, 0, 0);

    return this.db.foodEntry.groupBy({
      by: ['date'],
      where: { userId, date: { gte: since } },
      _sum: { calories: true, protein: true, carbs: true, fat: true },
      orderBy: { date: 'asc' },
    });
  }
}
