'use client';

import { useQuery } from '@tanstack/react-query';

export function usePingQuery() {
  return useQuery({
    queryKey: ['ping'],
    queryFn: async () => {
      const res = await fetch('/api/ping');
      if (!res.ok) throw new Error('Ping failed');
      const json = (await res.json()) as { data?: { ok: boolean }; ok?: boolean };
      return json.data ?? { ok: json.ok ?? false };
    },
  });
}
