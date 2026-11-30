import { create } from 'zustand';
import type { AuthState } from '../types/auth.types';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  setAuth: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('clario_token', token);
    }
    set({ user, token, isAuthenticated: true, isLoading: false });
  },
  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('clario_token');
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },
  setLoading: (isLoading) => set({ isLoading }),
}));
