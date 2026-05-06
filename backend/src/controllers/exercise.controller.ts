import { Request, Response, NextFunction } from 'express';
import { ExerciseService } from '../services/exercise.service';
import { sendSuccess } from '../utils/response';

const exerciseService = new ExerciseService();

export const createPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await exerciseService.createPlan(req.user!.userId, req.body);
    sendSuccess(res, data, 'Exercise plan created', 201);
  } catch (error) {
    next(error);
  }
};

export const getPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await exerciseService.getPlans(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const updatePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await exerciseService.updatePlan(req.user!.userId, req.params.id, req.body);
    sendSuccess(res, data, 'Exercise plan updated');
  } catch (error) {
    next(error);
  }
};

export const deletePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await exerciseService.deletePlan(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Exercise plan deleted');
  } catch (error) {
    next(error);
  }
};

export const logExercise = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await exerciseService.logExercise(req.user!.userId, req.body);
    sendSuccess(res, data, 'Exercise logged', 201);
  } catch (error) {
    next(error);
  }
};

export const getExerciseLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
    const data = await exerciseService.getLogsByDate(req.user!.userId, date);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const deleteExerciseLog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await exerciseService.deleteLog(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Exercise log deleted');
  } catch (error) {
    next(error);
  }
};

export const getWeeklyExerciseStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await exerciseService.getWeeklyStats(req.user!.userId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};
