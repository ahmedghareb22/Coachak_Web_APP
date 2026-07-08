'use client';

import { use, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import {
  useAbandonWorkout,
  useCompleteWorkout,
  useWorkoutSession,
} from '@/features/workouts/api/use-workout-session';
import { PrBadge } from '@/features/workouts/components/pr-badge';
import { RestTimer } from '@/features/workouts/components/rest-timer';
import { SessionExercisePanel } from '@/features/workouts/components/session-exercise-panel';
import { SessionSummary } from '@/features/workouts/components/session-summary';
import { useWorkoutSessionStore } from '@/features/workouts/stores/workout-session-store';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function WorkoutSessionPage({ params }: PageProps) {
  const { id } = use(params);
  const t = useTranslations('workouts.session');
  const router = useRouter();
  const query = useWorkoutSession(id);
  const completeWorkout = useCompleteWorkout(id);
  const abandonWorkout = useAbandonWorkout(id);
  const [summary, setSummary] = useState<
    import('@/features/workouts/api/types').WorkoutSummary | null
  >(null);

  const {
    activeExerciseId,
    setActiveExercise,
    recentPersonalRecords,
    clearRecentPersonalRecords,
    resetSession,
  } = useWorkoutSessionStore();

  useEffect(() => {
    return () => resetSession();
  }, [resetSession]);

  useEffect(() => {
    const first = query.data?.exercises[0];
    if (first && !activeExerciseId) {
      setActiveExercise(first.exerciseId);
    }
  }, [query.data, activeExerciseId, setActiveExercise]);

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  const handleComplete = async () => {
    try {
      const result = await completeWorkout.mutateAsync({});
      setSummary(result);
      resetSession();
    } catch {
      // surfaced via mutation
    }
  };

  const handleAbandon = async () => {
    try {
      await abandonWorkout.mutateAsync();
      resetSession();
      router.push('/workouts');
    } catch {
      // surfaced via mutation
    }
  };

  if (summary) {
    return (
      <div className="flex flex-col gap-6">
        <SessionSummary summary={summary} />
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/workouts/history">{t('viewHistory')}</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/workouts">{t('backToWorkouts')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Button variant="ghost" asChild className="self-start">
          <Link href="/workouts">{t('backToWorkouts')}</Link>
        </Button>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => void handleAbandon()}
            loading={abandonWorkout.isPending}
          >
            {t('abandon')}
          </Button>
          <Button
            onClick={() => void handleComplete()}
            loading={completeWorkout.isPending}
          >
            {t('complete')}
          </Button>
        </div>
      </div>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        onRetry={() => query.refetch()}
      >
        {(session) => {
          const hasUnavailable = session.exercises.some(
            (exercise) => exercise.exerciseAvailable === false,
          );

          return (
          <>
            <div>
              <h1 className="text-2xl font-semibold text-text">
                {session.workoutName}
              </h1>
              <p className="text-sm text-text-secondary">
                {t('volume', { kg: session.totalVolume })}
              </p>
            </div>

            {hasUnavailable && (
              <p className="rounded-md bg-warning/10 px-4 py-3 text-sm text-warning">
                {t('unavailableExercisesBanner')}
              </p>
            )}

            <RestTimer />

            {recentPersonalRecords.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-text">
                  {t('newPrs')}
                </span>
                {recentPersonalRecords.map((record) => (
                  <PrBadge
                    key={record.metric}
                    record={record}
                  />
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearRecentPersonalRecords}
                >
                  {t('dismissPrs')}
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {session.exercises.map((exercise) => (
                <SessionExercisePanel
                  key={exercise.exerciseId}
                  workoutId={session.id}
                  exercise={exercise}
                  isActive={activeExerciseId === exercise.exerciseId}
                  onSelect={() => setActiveExercise(exercise.exerciseId)}
                />
              ))}
            </div>

            {session.exercises.length === 0 && (
              <p className="text-text-secondary">{t('noExercises')}</p>
            )}
          </>
          );
        }}
      </QueryBoundary>
    </div>
  );
}
