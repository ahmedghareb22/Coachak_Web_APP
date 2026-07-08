import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { ActiveWorkoutResponse } from './types';

export function useActiveWorkout() {
  return useQuery({
    queryKey: ['workouts', 'active'],
    queryFn: () =>
      apiClient
        .get<ActiveWorkoutResponse>('/workouts/active')
        .then((r) => r.data),
    refetchOnWindowFocus: true,
  });
}
