import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { saveToken, clearToken, TOKEN_KEY, onUnauthorized } from '../lib/api';
import { queryClient } from '../lib/queryClient';
import { authService } from '../lib/services/auth.service';
import type { MeResponse } from '../lib/services/auth.service';

export const BIOMETRIC_KEY = 'biometric_enrolled';

interface AuthState {
  user: MeResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: boolean;

  login: (phone: string, code: string) => Promise<void>;
  onboard: (payload: { name: string; city?: string; vatEnabled: boolean; vatNumber?: string }) => Promise<void>;
  logout: () => Promise<void>;
  loadMe: () => Promise<void>;
  enrollBiometric: () => Promise<void>;
  unenrollBiometric: () => Promise<void>;
  isBiometricEnrolled: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  sessionError: false,

  login: async (phone, code) => {
    set({ isLoading: true });
    try {
      const { data } = await authService.verifyOtp({ phone, code });
      queryClient.clear();
      await saveToken(data.accessToken);
      const { data: me } = await authService.me();
      set({ user: me, isAuthenticated: true, isLoading: false, sessionError: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  onboard: async (payload) => {
    try {
      const { data } = await authService.onboard(payload);
      await saveToken(data.accessToken);
      queryClient.clear();
      set((state) => ({
        user: state.user ? { ...state.user, businessId: data.business.id, business: data.business } : null,
        isAuthenticated: true,
        sessionError: false,
      }));
    } catch (error) {
      // A dropped response can occur after the server committed onboarding.
      // Read the account before asking the merchant to submit the form again.
      try {
        const { data: me } = await authService.me();
        if (me.businessId) {
          queryClient.clear();
          set({ user: me, isAuthenticated: true, sessionError: false });
          return;
        }
      } catch { /* Keep the original failure and let the merchant retry. */ }
      throw error;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      await clearToken();
      queryClient.clear();
      await SecureStore.deleteItemAsync(BIOMETRIC_KEY);
      set({ user: null, isAuthenticated: false, sessionError: false });
    }
  },

  loadMe: async () => {
    set({ isLoading: true });
    try {
      const { data } = await authService.me();
      set({ user: data, isAuthenticated: true, isLoading: false, sessionError: false });
    } catch {
      // A network outage must not erase the merchant's session. Only an
      // explicit 401 from the interceptor revokes the local token.
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      set({ user: null, isAuthenticated: false, isLoading: false, sessionError: Boolean(token) });
    }
  },

  enrollBiometric: async () => {
    await SecureStore.setItemAsync(BIOMETRIC_KEY, 'true');
  },

  unenrollBiometric: async () => {
    await SecureStore.deleteItemAsync(BIOMETRIC_KEY);
  },

  isBiometricEnrolled: async () => {
    const val = await SecureStore.getItemAsync(BIOMETRIC_KEY);
    return val === 'true';
  },
}));

onUnauthorized(() => useAuthStore.setState({ user: null, isAuthenticated: false, sessionError: false }));
