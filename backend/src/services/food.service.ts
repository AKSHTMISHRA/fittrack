import { FoodRepository } from '../repositories/food.repository';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { CreateFoodEntryInput } from '../validators/food.validator';

export class FoodService {
  private foodRepo: FoodRepository;

  constructor() {
    this.foodRepo = new FoodRepository();
  }

  async addEntry(userId: string, data: CreateFoodEntryInput) {
    return this.foodRepo.create(userId, data);
  }

  async getEntriesByDate(userId: string, dateStr: string) {
    const date = new Date(dateStr);
    const entries = await this.foodRepo.findByUserAndDate(userId, date);
    const totals = await this.foodRepo.getDailyTotals(userId, date);
    return { entries, totals };
  }

  async getEntriesByRange(userId: string, startStr: string, endStr: string) {
    const start = new Date(startStr);
    const end = new Date(endStr);
    end.setHours(23, 59, 59, 999);
    return this.foodRepo.findByDateRange(userId, start, end);
  }

  async deleteEntry(userId: string, entryId: string) {
    const entry = await this.foodRepo.findById(entryId);
    if (!entry) throw new NotFoundError('Food entry');
    if (entry.userId !== userId) throw new ForbiddenError();
    return this.foodRepo.delete(entryId);
  }

  async getWeeklyTotals(userId: string) {
    const raw = await this.foodRepo.getWeeklyTotals(userId, 7);
    return raw.map((r) => ({
      date: r.date,
      calories: r._sum.calories ?? 0,
      protein: r._sum.protein ?? 0,
      carbs: r._sum.carbs ?? 0,
      fat: r._sum.fat ?? 0,
    }));
  }

  async getTodayTotals(userId: string) {
    return this.foodRepo.getDailyTotals(userId, new Date());
  }
}
