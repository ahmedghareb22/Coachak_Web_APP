import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { apiClient } from '@/lib/api/client';
import { useSaveVisionSession } from '@/features/vision/api/use-save-vision-session';
import { useVisionSession } from '@/features/vision/api/use-vision-session';
import { useVisionSessions } from '@/features/vision/api/use-vision-sessions';

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('vision api hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('saves a summary and returns the created session', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({
      data: { session: { id: 'session-1', exerciseKey: 'squat' } },
    } as never);

    const { result } = renderHook(() => useSaveVisionSession(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 10,
        holdSeconds: null,
        score: 90,
        durationSeconds: 120,
        aborted: false,
        lowConfidence: false,
        topErrors: [],
      });
    });

    expect(apiClient.post).toHaveBeenCalledWith('/vision/sessions', {
      exerciseKey: 'squat',
      trackingMode: 'reps',
      repCount: 10,
      holdSeconds: null,
      score: 90,
      durationSeconds: 120,
      aborted: false,
      lowConfidence: false,
      topErrors: [],
    });
  });

  it('lists summaries with pagination params', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { items: [], page: 2, pageSize: 5, total: 0, totalPages: 0 },
    } as never);

    renderHook(() => useVisionSessions({ page: 2, pageSize: 5, exerciseKey: 'squat' }), {
      wrapper,
    });

    await waitFor(() =>
      expect(apiClient.get).toHaveBeenCalledWith('/vision/sessions', {
        params: { page: 2, pageSize: 5, exerciseKey: 'squat' },
      }),
    );
  });

  it('fetches one summary by id', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { session: { id: 'session-1', exerciseKey: 'squat' } },
    } as never);

    renderHook(() => useVisionSession('session-1'), { wrapper });

    await waitFor(() =>
      expect(apiClient.get).toHaveBeenCalledWith('/vision/sessions/session-1'),
    );
  });
});
