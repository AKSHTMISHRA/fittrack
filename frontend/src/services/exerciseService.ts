import api from './api';
import { ExercisePlan, ExerciseLog } from '../types';

export const exerciseService = {
  createPlan: async (data: Partial<ExercisePlan>): Promise<ExercisePlan> => {
    const res = await api.post('/exercise/plan', data);
    return res.data.data;
  },

  getPlans: async (): Promise<ExercisePlan[]> => {
    const res = await api.get('/exercise/plan');
    return res.data.data;
  },

  updatePlan: async (id: string, data: Partial<ExercisePlan>): Promise<ExercisePlan> => {
    const res = await api.patch(`/exercise/plan/${id}`, data);
    return res.data.data;
  },

  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/exercise/plan/${id}`);
  },

  logExercise: async (data: {
    date: string; exerciseName: string; type: string;
    duration: number; caloriesBurned: number;
    sets?: number; reps?: number; weight?: number; notes?: string;
  }): Promise<ExerciseLog> => {
    const res = await api.post('/exercise/log', data);
    return res.data.data;
  },

  getLogs: async (date: string): Promise<{ logs: ExerciseLog[]; totalCaloriesBurned: number; totalDuration: number }> => {
    const res = await api.get('/exercise/log', { params: { date } });
    return res.data.data;
  },

  deleteLog: async (id: string): Promise<void> => {
    await api.delete(`/exercise/log/${id}`);
  },

  getWeeklyStats: async () => {
    const res = await api.get('/exercise/stats/weekly');
    return res.data.data;
  },
};
