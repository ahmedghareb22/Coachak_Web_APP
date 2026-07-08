'use client';

import { Calendar, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { WorkoutHistoryItem } from '../api/types';

type WorkoutHistoryListProps = {
  items: WorkoutHistoryItem[];
};

export function WorkoutHistoryList({ items }: WorkoutHistoryListProps) {
  const t = useTranslations('workouts.history');

  return (
    <div className="flex flex-col gap-3">
      {items.map((workout) => {
        const date = new Date(workout.completedAt);
        const formattedDate = date.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });

        return (
          <Card key={workout.id} interactive className="p-0">
            <Link
              href={`/workouts/history/${workout.id}`}
              className="flex min-h-11 items-center justify-between gap-4 p-4"
            >
              <div className="flex flex-col gap-1">
                <CardHeader className="p-0">
                  <CardTitle className="text-base">{workout.workoutName}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="size-3.5" aria-hidden />
                    {formattedDate}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 text-sm text-text-secondary">
                  {t('meta', {
                    duration: workout.durationMinutes,
                    sets: workout.setCount,
                    volume: workout.totalVolume,
                  })}
                </CardContent>
              </div>
              <ChevronRight className="size-5 shrink-0 text-text-muted" aria-hidden />
            </Link>
          </Card>
        );
      })}
    </div>
  );
}
