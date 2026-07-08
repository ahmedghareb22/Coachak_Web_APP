import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { ScheduleResponse, Weekday } from './types';

export function useSchedule() {
  return useQuery({
    queryKey: ['workout-schedule'],
    queryFn: () =>
      apiClient
        .get<ScheduleResponse>('/workout-schedule')
        .then((r) => r.data),
  });
}

export function useUpdateScheduleEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      weekday,
      templateId,
    }: {
      weekday: Weekday;
      templateId: string | null;
    }) =>
      apiClient
        .put(`/workout-schedule/${weekday}`, { templateId })
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-schedule'] });
    },
  });
}
