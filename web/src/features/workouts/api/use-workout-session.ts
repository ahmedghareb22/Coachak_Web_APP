import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type {
  CreateWorkoutInput,
  LogSetInput,
  LogSetResult,
  WorkoutSession,
  WorkoutSummary,
} from './types';

export function useWorkoutSession(workoutId: string) {
  return useQuery({
    queryKey: ['workouts', workoutId],
    queryFn: () =>
      apiClient
        .get<WorkoutSession>(`/workouts/${workoutId}`)
        .then((r) => r.data),
    enabled: Boolean(workoutId),
    refetchOnWindowFocus: true,
  });
}

export function useCreateWorkout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateWorkoutInput) =>
      apiClient.post<WorkoutSession>('/workouts', input).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['workouts', 'active'], { workout: data });
      queryClient.setQueryData(['workouts', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['workouts', 'active'] });
    },
  });
}

export function useLogSet(workoutId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LogSetInput) =>
      apiClient
        .post<LogSetResult>(`/workouts/${workoutId}/sets`, input)
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', workoutId] });
      queryClient.invalidateQueries({ queryKey: ['workouts', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['personal-records'] });
    },
  });
}

export function useCompleteWorkout(workoutId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input?: { workoutName?: string }) =>
      apiClient
        .post<WorkoutSummary>(`/workouts/${workoutId}/complete`, input ?? {})
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
      queryClient.removeQueries({ queryKey: ['workouts', 'active'] });
    },
  });
}

export function useAbandonWorkout(workoutId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiClient
        .post<{ id: string; status: string }>(`/workouts/${workoutId}/abandon`)
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts'] });
      queryClient.removeQueries({ queryKey: ['workouts', 'active'] });
      queryClient.removeQueries({ queryKey: ['workouts', workoutId] });
    },
  });
}
