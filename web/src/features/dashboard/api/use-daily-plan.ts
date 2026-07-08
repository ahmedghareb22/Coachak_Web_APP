import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { DailyPlan } from './types';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function useDailyPlan(date = todayIsoDate()) {
  return useQuery({
    queryKey: ['dashboard', 'daily-plan', date],
    queryFn: () =>
      apiClient
        .get<DailyPlan>('/ai/daily-plan', { params: { date } })
        .then((r) => r.data),
  });
}
