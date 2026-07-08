'use client';

import { Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ScheduleEntry, TemplateListItem } from '../api/types';

type WeeklyScheduleGridProps = {
  entries: ScheduleEntry[];
  templates: TemplateListItem[];
  onAssign: (weekday: ScheduleEntry['weekday'], templateId: string | null) => void;
  onStartWorkout?: (templateId: string) => void;
  isUpdating?: boolean;
  isStarting?: boolean;
};

export function WeeklyScheduleGrid({
  entries,
  templates,
  onAssign,
  onStartWorkout,
  isUpdating,
  isStarting,
}: WeeklyScheduleGridProps) {
  const t = useTranslations('workouts.schedule');

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <Card
          key={entry.weekday}
          className={entry.isWorkoutDay ? undefined : 'opacity-60'}
        >
          <CardHeader>
            <CardTitle className="text-base">
              {t(`weekdays.${entry.weekday}`)}
            </CardTitle>
            <CardDescription>
              {entry.isWorkoutDay ? t('workoutDay') : t('restDay')}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {entry.isWorkoutDay ? (
              <>
                <select
                  className="flex h-12 w-full rounded-md border border-border bg-surface px-4 text-sm text-text disabled:opacity-50"
                  value={entry.templateId ?? ''}
                  disabled={isUpdating}
                  onChange={(e) =>
                    onAssign(
                      entry.weekday,
                      e.target.value ? e.target.value : null,
                    )
                  }
                  aria-label={t('selectTemplate', {
                    day: t(`weekdays.${entry.weekday}`),
                  })}
                >
                  <option value="">{t('noTemplate')}</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                {entry.templateId && onStartWorkout && (
                  <Button
                    className="min-h-11 w-full"
                    leftIcon={<Play className="size-4" aria-hidden />}
                    loading={isStarting}
                    onClick={() => onStartWorkout(entry.templateId!)}
                  >
                    {t('startWorkout')}
                  </Button>
                )}
              </>
            ) : (
              <p className="text-sm text-text-muted">{t('notScheduled')}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
