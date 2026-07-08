import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { SessionItem } from './types';

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: () =>
      apiClient
        .get<{ sessions: SessionItem[] }>('/auth/sessions')
        .then((r) => r.data.sessions),
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      apiClient.delete(`/auth/sessions/${sessionId}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}
