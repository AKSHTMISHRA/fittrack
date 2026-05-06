import { Request, Response, NextFunction } from 'express';
import { ProfileService } from '../services/profile.service';
import { sendSuccess } from '../utils/response';

const profileService = new ProfileService();

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await profileService.getProfile(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await profileService.updateProfile(req.user!.userId, req.body);
    sendSuccess(res, data, 'Profile updated');
  } catch (error) {
    next(error);
  }
};

export const logWeight = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { weight, date, notes } = req.body;
    const data = await profileService.logWeight(req.user!.userId, weight, date, notes);
    sendSuccess(res, data, 'Weight logged', 201);
  } catch (error) {
    next(error);
  }
};

export const getWeightHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const data = await profileService.getWeightHistory(req.user!.userId, days);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getGoalProgress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await profileService.getGoalProgress(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};
