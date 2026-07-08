import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useSessionStore } from '@/stores/session-store';
import type { LoginForm, RegisterForm } from '../schemas/auth-schemas';
import type { LoginResponse, ProfileResponse } from './types';

let bootstrapPromise: Promise<boolean> | null = null;

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterForm) =>
      apiClient.post('/auth/register', data).then((r) => r.data),
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginForm) =>
      apiClient.post<LoginResponse>('/auth/login', data).then((r) => r.data),
    onSuccess: (data) => {
      useSessionStore.getState().setAuthenticated(data.user, data.accessToken);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post('/auth/logout').then((r) => r.data),
    onSuccess: () => {
      useSessionStore.getState().setUnauthenticated();
      queryClient.clear();
    },
  });
}

export function useMe(enabled = true) {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => apiClient.get<ProfileResponse>('/users/me').then((r) => r.data),
    enabled,
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) =>
      apiClient.post('/auth/verify-email', { token }).then((r) => r.data),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) =>
      apiClient.post('/auth/resend-verification', { email }).then((r) => r.data),
  });
}

export async function bootstrapSession(): Promise<boolean> {
  if (bootstrapPromise) {
    return bootstrapPromise;
  }

  bootstrapPromise = bootstrapSessionOnce().finally(() => {
    bootstrapPromise = null;
  });
  return bootstrapPromise;
}

async function bootstrapSessionOnce(): Promise<boolean> {
  try {
    const refresh = await apiClient.post<{ accessToken: string }>('/auth/refresh');
    const profile = await apiClient.get<ProfileResponse>('/users/me', {
      headers: { Authorization: `Bearer ${refresh.data.accessToken}` },
    });
    useSessionStore.getState().setAuthenticated(
      {
        id: profile.data.id,
        email: profile.data.email,
        fullName: profile.data.fullName,
        role: profile.data.role,
        onboardingCompleted: profile.data.onboardingCompleted,
      },
      refresh.data.accessToken,
    );
    return true;
  } catch {
    useSessionStore.getState().setUnauthenticated();
    return false;
  }
}
