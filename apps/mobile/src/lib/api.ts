/**
 * دفتر API Client
 *
 * Connects to the exact API root in EXPO_PUBLIC_API_URL.
 * JWT is stored in SecureStore and injected as a Bearer header automatically.
 * On 401 the token is cleared and the app navigates to the auth flow.
 */
import { create, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { resolveApiBaseUrl } from './api-url';
import { queryClient } from './queryClient';

const BASE_URL = resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL, __DEV__);

export const TOKEN_KEY = 'daftar_jwt';
let unauthorizedHandler: () => void = () => {};
export function onUnauthorized(handler: () => void) { unauthorizedHandler = handler; }

export const apiClient = create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Request interceptor — attach JWT ────────────────────────────────────────
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor — handle 401 ───────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      queryClient.clear();
      unauthorizedHandler();
      router.replace('/(auth)/login');
    }
    return Promise.reject(error);
  },
);

// ── Auth helpers ─────────────────────────────────────────────────────────────
export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}
