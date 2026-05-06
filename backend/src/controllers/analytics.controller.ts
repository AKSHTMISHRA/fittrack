import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { sendSuccess } from '../utils/response';

const analyticsService = new AnalyticsService();

export const getDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getDashboardSummary(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getWeeklyAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getWeeklyAnalytics(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};
