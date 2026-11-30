import { apiClient } from '@/shared/lib/axios';
import type { AuthUser } from '../types/auth.types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const authService = {
  getGoogleLoginUrl: () => `${API_URL}/auth/google`,
  getGithubLoginUrl: () => `${API_URL}/auth/github`,

  async getMe(): Promise<AuthUser> {
    const response = await apiClient.get<{ data: AuthUser }>('/auth/me');
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },
};
