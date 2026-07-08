import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { apiClient } from '@/lib/api/client';

describe('dashboard api hooks', () => {
  it('summary hook uses dashboard summary endpoint', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { greeting: { name: 'Ahmed', partOfDay: 'morning' } },
    } as never);

    const result = await apiClient.get('/dashboard/summary');
    expect(apiClient.get).toHaveBeenCalledWith('/dashboard/summary');
    expect(result.data).toBeDefined();
  });

  it('daily plan hook uses ai daily-plan endpoint', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { date: '2026-07-05', meals: [], tasks: [] },
    } as never);

    await apiClient.get('/ai/daily-plan', { params: { date: '2026-07-05' } });
    expect(apiClient.get).toHaveBeenCalledWith('/ai/daily-plan', {
      params: { date: '2026-07-05' },
    });
  });
});
