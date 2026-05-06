import api from './api';
import axios from 'axios';

export const authService = {
  register: async (data: {
    email: string; password: string; firstName: string; lastName: string;
    age: number; gender: string; height: number; weight: number;
    goalType?: string; calorieGoal?: number; targetWeight?: number;
  }) => {
    const res = await api.post('/auth/register', data);
    return res.data.data;
  },

  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data.data;
  },

  logout: async (refreshToken: string) => {
    await api.post('/auth/logout', { refreshToken });
  },

  refreshTokens: async (refreshToken: string) => {
    const res = await axios.post('/api/auth/refresh', { refreshToken });
    return res.data.data;
  },
};
