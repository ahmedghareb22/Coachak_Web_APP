import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { DashboardSummary } from './types';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () =>
      apiClient.get<DashboardSummary>('/dashboard/summary').then((r) => r.data),
    refetchOnWindowFocus: true,
  });
}
