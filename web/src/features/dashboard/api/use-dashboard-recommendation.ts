import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { DashboardRecommendation } from './types';

export function useDashboardRecommendation() {
  return useQuery({
    queryKey: ['dashboard', 'recommendation'],
    queryFn: () =>
      apiClient
        .post<DashboardRecommendation>('/ai/recommendations', {
          type: 'workout',
          situation: 'dashboard_home',
        })
        .then((r) => r.data),
    retry: 1,
  });
}
