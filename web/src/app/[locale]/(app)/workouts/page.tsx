'use client';

import { useState } from 'react';
import {
  Calendar,
  Dumbbell,
  History,
  LayoutTemplate,
  Play,
  Trophy,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useActiveWorkout } from '@/features/workouts/api/use-active-workout';
import { useAbandonWorkout } from '@/features/workouts/api/use-workout-session';
import { useStartWorkout } from '@/features/workouts/api/use-start-workout';
import { useSchedule } from '@/features/workouts/api/use-schedule';
import { ActiveSessionDialog } from '@/features/workouts/components/active-session-dialog';

const NAV_ITEMS = [
  { href: '/exercises', icon: Dumbbell, labelKey: 'browseExercises' },
  { href: '/workouts/history', icon: History, labelKey: 'history' },
  { href: '/workouts/records', icon: Trophy, labelKey: 'records' },
  { href: '/workouts/templates', icon: LayoutTemplate, labelKey: 'templates' },
  { href: '/workouts/schedule', icon: Calendar, labelKey: 'schedule' },
] as const;

export default function WorkoutsPage() {
  const t = useTranslations('workouts');
  const router = useRouter();
  const activeQuery = useActiveWorkout();
  const scheduleQuery = useSchedule();
  const {
    startWorkout,
    isStarting,
  } = useStartWorkout();
  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const activeWorkout = activeQuery.data?.workout ?? null;
  const abandonWorkout = useAbandonWorkout(activeWorkout?.id ?? '');

  const apiError: ApiError | null = activeQuery.error
    ? toApiError(activeQuery.error)
    : null;

  const handleStartWorkout = async () => {
    const todayEntry = scheduleQuery.data?.entries.find(
      (e) => e.isWorkoutDay && e.templateId,
    );
    const input = todayEntry?.templateId
      ? { templateId: todayEntry.templateId }
      : {};

    if (activeWorkout) {
      setShowResumeDialog(true);
      return;
    }

    await startWorkout(input);
  };

  const handleDiscardActive = async () => {
    if (!activeWorkout) return;
    await abandonWorkout.mutateAsync();
    setShowResumeDialog(false);
    await activeQuery.refetch();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
        <p className="text-text-secondary">{t('subtitle')}</p>
      </div>

      <QueryBoundary
        isLoading={activeQuery.isLoading}
        isError={activeQuery.isError}
        error={apiError}
        data={activeQuery.data}
        onRetry={() => activeQuery.refetch()}
      >
        {(data) => (
          <Card>
            <CardHeader>
              <CardTitle>
                {data.workout ? t('activeSession.title') : t('start.title')}
              </CardTitle>
              <CardDescription>
                {data.workout
                  ? t('activeSession.description', {
                      name: data.workout.workoutName,
                    })
                  : t('start.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                leftIcon={<Play className="size-4" aria-hidden />}
                loading={isStarting}
                onClick={() => {
                  if (data.workout) {
                    router.push(`/workouts/session/${data.workout.id}`);
                  } else {
                    void handleStartWorkout();
                  }
                }}
              >
                {data.workout ? t('activeSession.resume') : t('start.button')}
              </Button>
              {data.workout && (
                <Button
                  variant="danger"
                  loading={abandonWorkout.isPending}
                  onClick={() => setShowResumeDialog(true)}
                >
                  {t('activeSession.discard')}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </QueryBoundary>

      {activeWorkout && (
        <ActiveSessionDialog
          open={showResumeDialog}
          onOpenChange={setShowResumeDialog}
          workoutName={activeWorkout.workoutName}
          onResume={() => router.push(`/workouts/session/${activeWorkout.id}`)}
          onDiscard={() => void handleDiscardActive()}
          isDiscarding={abandonWorkout.isPending}
        />
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {NAV_ITEMS.map(({ href, icon: Icon, labelKey }) => (
          <Card key={href} interactive className="p-0">
            <Link
              href={href}
              className="flex min-h-11 items-center gap-3 p-4"
            >
              <Icon className="size-5 text-primary" aria-hidden />
              <span className="font-medium text-text">{t(`nav.${labelKey}`)}</span>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
