import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { PersonalRecordsResponse } from './types';

export function usePersonalRecords(exerciseId?: string) {
  return useQuery({
    queryKey: ['personal-records', exerciseId ?? 'all'],
    queryFn: () =>
      apiClient
        .get<PersonalRecordsResponse>('/personal-records', {
          params: exerciseId ? { exerciseId } : undefined,
        })
        .then((r) => r.data),
  });
}
