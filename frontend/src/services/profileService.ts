import api from './api';
import { Profile, GoalProgress, WeightLog } from '../types';

export const profileService = {
  getProfile: async (): Promise<{ profile: Profile; email: string }> => {
    const res = await api.get('/profile');
    return res.data.data;
  },

  updateProfile: async (data: Partial<Profile>): Promise<Profile> => {
    const res = await api.patch('/profile', data);
    return res.data.data;
  },

  logWeight: async (weight: number, date?: string, notes?: string): Promise<WeightLog> => {
    const res = await api.post('/profile/weight', { weight, date, notes });
    return res.data.data;
  },

  getWeightHistory: async (days = 30): Promise<WeightLog[]> => {
    const res = await api.get('/profile/weight-history', { params: { days } });
    return res.data.data;
  },

  getGoalProgress: async (): Promise<GoalProgress> => {
    const res = await api.get('/profile/goal-progress');
    return res.data.data;
  },
};
