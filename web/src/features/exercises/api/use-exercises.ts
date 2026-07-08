import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type {
  ExerciseFilters,
  ExerciseListResponse,
  FavoriteResult,
} from './types';

function buildExerciseParams(filters: ExerciseFilters): Record<string, string> {
  const params: Record<string, string> = {};
  if (filters.search) params.search = filters.search;
  if (filters.category) params.category = filters.category;
  if (filters.muscleGroup) params.muscleGroup = filters.muscleGroup;
  if (filters.difficulty) params.difficulty = filters.difficulty;
  if (filters.favoritesOnly) params.favoritesOnly = 'true';
  if (filters.page) params.page = String(filters.page);
  if (filters.pageSize) params.pageSize = String(filters.pageSize);
  return params;
}

export function useExercises(filters: ExerciseFilters = {}) {
  return useQuery({
    queryKey: ['exercises', filters],
    queryFn: () =>
      apiClient
        .get<ExerciseListResponse>('/exercises', {
          params: buildExerciseParams(filters),
        })
        .then((r) => r.data),
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      exerciseId,
      isFavorite,
    }: {
      exerciseId: string;
      isFavorite: boolean;
    }) => {
      const response = isFavorite
        ? await apiClient.delete<FavoriteResult>(`/exercises/${exerciseId}/favorite`)
        : await apiClient.post<FavoriteResult>(`/exercises/${exerciseId}/favorite`);
      return response.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      queryClient.invalidateQueries({
        queryKey: ['exercises', variables.exerciseId],
      });
    },
  });
}
