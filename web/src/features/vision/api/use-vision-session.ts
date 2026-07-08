import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { VisionSessionSummary } from './types';

export function useVisionSession(sessionId: string) {
  return useQuery({
    queryKey: ['vision', 'sessions', sessionId],
    queryFn: () =>
      apiClient
        .get<{ session: VisionSessionSummary }>(`/vision/sessions/${sessionId}`)
        .then((r) => r.data.session),
    enabled: Boolean(sessionId),
  });
}
