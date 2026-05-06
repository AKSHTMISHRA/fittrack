import { Request, Response, NextFunction } from 'express';
import { FoodService } from '../services/food.service';
import { sendSuccess } from '../utils/response';

const foodService = new FoodService();

export const addFoodEntry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await foodService.addEntry(req.user!.userId, req.body);
    sendSuccess(res, data, 'Food entry added', 201);
  } catch (error) {
    next(error);
  }
};

export const getFoodEntries = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, startDate, endDate } = req.query as Record<string, string>;

    if (startDate && endDate) {
      const data = await foodService.getEntriesByRange(req.user!.userId, startDate, endDate);
      return sendSuccess(res, data);
    }

    const targetDate = date || new Date().toISOString().split('T')[0];
    const data = await foodService.getEntriesByDate(req.user!.userId, targetDate);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const deleteFoodEntry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await foodService.deleteEntry(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Food entry deleted');
  } catch (error) {
    next(error);
  }
};

export const getWeeklyFoodStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await foodService.getWeeklyTotals(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getTodayFoodStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await foodService.getTodayTotals(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};
