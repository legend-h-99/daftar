import { apiClient } from '../api';

export interface RequestOtpPayload {
  phone: string;
}

export interface VerifyOtpPayload {
  phone: string;
  code: string;
}

export interface AuthResponse {
  accessToken: string;
  hasBusiness: boolean;
  user: {
    id: string;
    phone: string;
    businessId?: string | null;
  };
}

export interface MeResponse {
  id: string;
  phone?: string | null;
  businessId?: string | null;
  business?: { id: string; name: string; city?: string | null; vatEnabled: boolean; vatNumber?: string | null } | null;
}

export const authService = {
  requestOtp: (payload: RequestOtpPayload) =>
    apiClient.post<{ message: string }>('/auth/otp/request', payload),

  verifyOtp: (payload: VerifyOtpPayload) =>
    apiClient.post<AuthResponse>('/auth/otp/verify', payload),

  me: () =>
    apiClient.get<MeResponse>('/auth/me'),

  onboard: (payload: { name: string; city?: string; vatEnabled: boolean; vatNumber?: string }) =>
    apiClient.post<{ accessToken: string; business: NonNullable<MeResponse['business']> }>('/onboarding', payload),

  logout: () =>
    apiClient.post('/auth/logout'),
};
