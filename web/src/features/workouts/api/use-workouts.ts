import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { WorkoutHistoryResponse } from './types';

export function useWorkoutHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['workouts', 'history', page, pageSize],
    queryFn: () =>
      apiClient
        .get<WorkoutHistoryResponse>('/workouts', {
          params: { page, pageSize },
        })
        .then((r) => r.data),
  });
}
