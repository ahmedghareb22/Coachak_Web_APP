import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { SaveVisionSessionInput, VisionSessionSummary } from './types';

export function useSaveVisionSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SaveVisionSessionInput) =>
      apiClient
        .post<{ session: VisionSessionSummary }>('/vision/sessions', input)
        .then((r) => r.data.session),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vision', 'sessions'] });
    },
  });
}
