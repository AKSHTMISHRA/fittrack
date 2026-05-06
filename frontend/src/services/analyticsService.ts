import api from './api';
import { DashboardData } from '../types';

export const analyticsService = {
  getDashboard: async (): Promise<DashboardData> => {
    const res = await api.get('/analytics/dashboard');
    return res.data.data;
  },

  getWeeklyAnalytics: async () => {
    const res = await api.get('/analytics/weekly');
    return res.data.data;
  },
};
