'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useSchedule, useUpdateScheduleEntry } from '@/features/workouts/api/use-schedule';
import { useStartWorkout } from '@/features/workouts/api/use-start-workout';
import { useTemplates } from '@/features/workouts/api/use-templates';
import { WeeklyScheduleGrid } from '@/features/workouts/components/weekly-schedule-grid';
import { toast } from 'sonner';

export default function WorkoutSchedulePage() {
  const t = useTranslations('workouts.schedule');
  const scheduleQuery = useSchedule();
  const templatesQuery = useTemplates();
  const updateEntry = useUpdateScheduleEntry();
  const { startWorkout, isStarting } = useStartWorkout();

  const isLoading = scheduleQuery.isLoading || templatesQuery.isLoading;
  const isError = scheduleQuery.isError || templatesQuery.isError;
  const apiError: ApiError | null = isError
    ? toApiError(scheduleQuery.error ?? templatesQuery.error)
    : null;

  const combinedData =
    scheduleQuery.data && templatesQuery.data
      ? { schedule: scheduleQuery.data, templates: templatesQuery.data.items }
      : undefined;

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
        isLoading={isLoading}
        isError={isError}
        error={apiError}
        data={combinedData}
        onRetry={() => {
          void scheduleQuery.refetch();
          void templatesQuery.refetch();
        }}
      >
        {(data) => (
          <WeeklyScheduleGrid
            entries={data.schedule.entries}
            templates={data.templates}
            isUpdating={updateEntry.isPending}
            isStarting={isStarting}
            onAssign={async (weekday, templateId) => {
              try {
                await updateEntry.mutateAsync({ weekday, templateId });
                toast.success(t('saved'));
              } catch {
                toast.error(t('saveError'));
              }
            }}
            onStartWorkout={(templateId) => {
              void startWorkout({ templateId });
            }}
          />
        )}
      </QueryBoundary>
    </div>
  );
}
