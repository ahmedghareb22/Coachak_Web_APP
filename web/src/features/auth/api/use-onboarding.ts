import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { OnboardingResponse } from './types';

export function useOnboarding() {
  return useQuery({
    queryKey: ['onboarding'],
    queryFn: () =>
      apiClient.get<OnboardingResponse>('/users/me/onboarding').then((r) => r.data),
  });
}

export function useUpdateOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<OnboardingResponse>) =>
      apiClient.put<OnboardingResponse>('/users/me/onboarding', data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
