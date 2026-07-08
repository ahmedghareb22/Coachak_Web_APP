import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useRouter, usePathname } from '@/lib/i18n/navigation';
import { useSessionStore } from '@/stores/session-store';
import type { ProfileForm } from '../schemas/auth-schemas';
import type { ProfileResponse } from './types';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  return useMutation({
    mutationFn: (data: ProfileForm) =>
      apiClient.put<ProfileResponse>('/users/me', data).then((r) => r.data),
    onSuccess: (data, variables) => {
      useSessionStore.getState().updateUser({
        fullName: data.fullName,
        onboardingCompleted: data.onboardingCompleted,
      });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      if (variables.preferredLanguage) {
        router.replace(pathname, { locale: variables.preferredLanguage });
      }
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.delete('/users/me').then((r) => r.data),
    onSuccess: () => {
      useSessionStore.getState().setUnauthenticated('/');
      queryClient.clear();
    },
  });
}
