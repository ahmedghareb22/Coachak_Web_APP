import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { ExerciseDetail } from './types';

export function useExerciseDetail(exerciseId: string) {
  return useQuery({
    queryKey: ['exercises', exerciseId],
    queryFn: () =>
      apiClient
        .get<ExerciseDetail>(`/exercises/${exerciseId}`)
        .then((r) => r.data),
    enabled: Boolean(exerciseId),
  });
}
