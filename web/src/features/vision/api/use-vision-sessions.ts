import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { VisionSessionsList } from './types';

type ListParams = {
  page?: number;
  pageSize?: number;
  exerciseKey?: string;
};

export function useVisionSessions(params: ListParams = {}) {
  const { page = 1, pageSize = 20, exerciseKey } = params;

  return useQuery({
    queryKey: ['vision', 'sessions', page, pageSize, exerciseKey],
    queryFn: () =>
      apiClient
        .get<VisionSessionsList>('/vision/sessions', {
          params: { page, pageSize, exerciseKey },
        })
        .then((r) => r.data),
  });
}
