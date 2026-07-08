'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useWorkoutSession } from '@/features/workouts/api/use-workout-session';
import { SetRow } from '@/features/workouts/components/set-row';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function WorkoutHistoryDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const t = useTranslations('workouts.history.detail');
  const query = useWorkoutSession(id);

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" asChild className="self-start">
        <Link href="/workouts/history">{t('back')}</Link>
      </Button>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        onRetry={() => query.refetch()}
      >
        {(session) => (
          <>
            <div>
              <h1 className="text-2xl font-semibold text-text">
                {session.workoutName}
              </h1>
              {session.completedAt && (
                <p className="text-sm text-text-secondary">
                  {new Date(session.completedAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-text-secondary">
                    {t('duration')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-numeric text-xl font-semibold">
                  {session.durationMinutes ?? '—'}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-text-secondary">
                    {t('volume')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-numeric text-xl font-semibold">
                  {session.totalVolume}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-text-secondary">
                    {t('exercises')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-numeric text-xl font-semibold">
                  {session.exercises.length}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm text-text-secondary">
                    {t('sets')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-numeric text-xl font-semibold">
                  {session.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)}
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col gap-4">
              {session.exercises.map((exercise) => (
                <Card key={exercise.exerciseId}>
                  <CardHeader>
                    <CardTitle className="text-base">{exercise.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    {exercise.sets.length === 0 ? (
                      <p className="text-sm text-text-muted">{t('noSets')}</p>
                    ) : (
                      exercise.sets.map((set, index) => (
                        <SetRow key={set.id} set={set} index={index} />
                      ))
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </QueryBoundary>
    </div>
  );
}
