import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { ForgotPasswordForm, ResetPasswordForm } from '../schemas/auth-schemas';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (data: ForgotPasswordForm) =>
      apiClient.post('/auth/forgot-password', data).then((r) => r.data),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { token: string; password: string }) =>
      apiClient.post('/auth/reset-password', data).then((r) => r.data),
  });
}

export type { ResetPasswordForm };
