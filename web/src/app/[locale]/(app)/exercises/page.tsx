'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import type { ExerciseFilters } from '@/features/exercises/api/types';
import { useExercises } from '@/features/exercises/api/use-exercises';
import { ExerciseCard } from '@/features/exercises/components/exercise-card';
import { ExerciseFiltersBar } from '@/features/exercises/components/exercise-filters';

export default function ExercisesPage() {
  const t = useTranslations('exercises');
  const [filters, setFilters] = useState<ExerciseFilters>({
    page: 1,
    pageSize: 20,
  });
  const query = useExercises(filters);

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
        <p className="text-text-secondary">{t('subtitle')}</p>
      </div>

      <ExerciseFiltersBar filters={filters} onChange={setFilters} />

      {filters.favoritesOnly &&
        !query.isLoading &&
        !query.isError &&
        query.data?.items.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('emptyFavoritesTitle')}</CardTitle>
              <CardDescription>{t('emptyFavoritesDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="secondary"
                onClick={() => setFilters((prev) => ({ ...prev, favoritesOnly: false }))}
              >
                {t('filters.all')}
              </Button>
            </CardContent>
          </Card>
        )}

      {!(
        filters.favoritesOnly &&
        !query.isLoading &&
        !query.isError &&
        query.data?.items.length === 0
      ) && (
      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        isEmpty={
          query.data?.items.length === 0 && !filters.favoritesOnly
        }
        onRetry={() => query.refetch()}
      >
        {(data) => (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.items.map((exercise) => (
                <ExerciseCard key={exercise.id} exercise={exercise} />
              ))}
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  disabled={filters.page === 1}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      page: Math.max(1, (prev.page ?? 1) - 1),
                    }))
                  }
                >
                  {t('pagination.previous')}
                </Button>
                <span className="text-sm text-text-secondary">
                  {t('pagination.page', {
                    page: data.page,
                    total: data.totalPages,
                  })}
                </span>
                <Button
                  variant="secondary"
                  disabled={data.page >= data.totalPages}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      page: (prev.page ?? 1) + 1,
                    }))
                  }
                >
                  {t('pagination.next')}
                </Button>
              </div>
            )}
          </>
        )}
      </QueryBoundary>
      )}
    </div>
  );
}
