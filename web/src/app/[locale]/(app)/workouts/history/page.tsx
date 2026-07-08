'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useWorkoutHistory } from '@/features/workouts/api/use-workouts';
import { WorkoutHistoryList } from '@/features/workouts/components/workout-history-list';

export default function WorkoutHistoryPage() {
  const t = useTranslations('workouts.history');
  const [page, setPage] = useState(1);
  const query = useWorkoutHistory(page);

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" asChild className="self-start">
          <Link href="/workouts">{t('back')}</Link>
        </Button>
        <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
        <p className="text-text-secondary">{t('subtitle')}</p>
      </div>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        isEmpty={query.data?.items.length === 0}
        onRetry={() => query.refetch()}
      >
        {(data) => (
          <>
            <WorkoutHistoryList items={data.items} />

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t('pagination.previous')}
                </Button>
                <span className="text-sm text-text-secondary">
                  {t('pagination.page', { page: data.page, total: data.totalPages })}
                </span>
                <Button
                  variant="secondary"
                  disabled={data.page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('pagination.next')}
                </Button>
              </div>
            )}
          </>
        )}
      </QueryBoundary>
    </div>
  );
}
