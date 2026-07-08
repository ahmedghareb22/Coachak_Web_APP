'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useExerciseDetail } from '@/features/exercises/api/use-exercise-detail';
import { ExerciseDetailView } from '@/features/exercises/components/exercise-detail-view';
import { mapExerciseNameToVisionKey } from '@/features/vision/engine/exercise-map';
import { useStartWorkout } from '@/features/workouts/api/use-start-workout';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function ExerciseDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const t = useTranslations('exercises');
  const router = useRouter();
  const query = useExerciseDetail(id);
  const { startWorkout, isStarting } = useStartWorkout();

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" asChild className="self-start">
        <Link href="/exercises">{t('backToLibrary')}</Link>
      </Button>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        onRetry={() => query.refetch()}
      >
        {(exercise) => {
          const visionKey = mapExerciseNameToVisionKey(exercise.name);
          return (
            <ExerciseDetailView
              exercise={exercise}
              isStartingWorkout={isStarting}
              onStartWorkout={() =>
                void startWorkout({ exerciseIds: [exercise.id] })
              }
              isVisionAiSupported={Boolean(visionKey)}
              onStartVisionAi={
                visionKey
                  ? () => router.push(`/vision/session/${visionKey}`)
                  : undefined
              }
            />
          );
        }}
      </QueryBoundary>
    </div>
  );
}
