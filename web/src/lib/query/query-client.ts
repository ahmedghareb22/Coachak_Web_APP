import { QueryClient } from '@tanstack/react-query';
import type { ApiError } from '@/lib/api/types';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (count, error) => {
          const apiError = error as unknown as ApiError;
          return apiError?.retryable === true && count < 3;
        },
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
      },
    },
  });
}
