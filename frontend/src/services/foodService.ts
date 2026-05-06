import api from './api';
import { FoodEntry, MacroTotals } from '../types';

export const foodService = {
  addEntry: async (data: {
    date: string; foodName: string; calories: number;
    protein?: number; carbs?: number; fat?: number;
    quantity?: number; unit?: string; mealType?: string;
  }): Promise<FoodEntry> => {
    const res = await api.post('/food', data);
    return res.data.data;
  },

  getEntries: async (date: string): Promise<{ entries: FoodEntry[]; totals: MacroTotals }> => {
    const res = await api.get('/food', { params: { date } });
    return res.data.data;
  },

  getRange: async (startDate: string, endDate: string): Promise<FoodEntry[]> => {
    const res = await api.get('/food', { params: { startDate, endDate } });
    return res.data.data;
  },

  deleteEntry: async (id: string): Promise<void> => {
    await api.delete(`/food/${id}`);
  },

  getWeeklyStats: async () => {
    const res = await api.get('/food/stats/weekly');
    return res.data.data;
  },

  getTodayStats: async (): Promise<MacroTotals> => {
    const res = await api.get('/food/stats/today');
    return res.data.data;
  },
};
