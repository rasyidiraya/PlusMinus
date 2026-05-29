/**
 * services/api.ts
 * ───────────────
 * Layer komunikasi ke backend Express.
 * Semua HTTP request terpusat di sini.
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { API_BASE_URL } from '@/constants/config';

const BASE_URL = API_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ─── Token Storage ───────────────────────────────────────────────
export const TokenStorage = {
  async get(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') return localStorage.getItem('jwt_token');
      return await SecureStore.getItemAsync('jwt_token');
    } catch { return null; }
  },
  async set(token: string): Promise<void> {
    if (Platform.OS === 'web') localStorage.setItem('jwt_token', token);
    else await SecureStore.setItemAsync('jwt_token', token);
  },
  async remove(): Promise<void> {
    if (Platform.OS === 'web') localStorage.removeItem('jwt_token');
    else await SecureStore.deleteItemAsync('jwt_token');
  },
};

// ─── Interceptor: sisipkan Bearer Token ──────────────────────────
api.interceptors.request.use(async (config) => {
  const token = await TokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────
export const authAPI = {
  register: (name: string, email: string, password: string) =>
    api.post('/api/register', { name, email, password }),
  login: (email: string, password: string) =>
    api.post('/api/login', { email, password }),
  googleLogin: (accessToken: string, googleUser: any) =>
    api.post('/api/auth/google', { accessToken, googleUser }),
};

// ─── Profile ─────────────────────────────────────────────────────
export const profileAPI = {
  get: () => api.get('/api/profile'),
  deleteAccount: () => api.delete('/api/account'),
};

// ─── Dashboard ───────────────────────────────────────────────────
export const dashboardAPI = {
  get: (month?: number, year?: number) => {
    const params: any = {};
    if (month) params.month = month;
    if (year) params.year = year;
    return api.get('/api/dashboard', { params });
  },
};

// ─── Transactions ────────────────────────────────────────────────
export const transactionAPI = {
  create: (data: {
    categoryId?: number;
    type: string;
    amount: number;
    note?: string;
    date: string;
  }) => api.post('/api/transactions', data),

  update: (id: number, data: Partial<{
    categoryId: number | null;
    type: string;
    amount: number;
    note: string;
    date: string;
  }>) => api.put(`/api/transactions/${id}`, data),

  delete: (id: number) => api.delete(`/api/transactions/${id}`),
};

// ─── Categories ──────────────────────────────────────────────────
export const categoryAPI = {
  getAll: (type?: 'plus' | 'minus') => {
    const params: any = {};
    if (type) params.type = type;
    return api.get('/api/categories', { params });
  },
};

// ─── Statistics ──────────────────────────────────────────────────
export const statisticsAPI = {
  get: (months: number = 6, period: string = 'month') =>
    api.get('/api/statistics', { params: { months, period } }),
};

export default api;
