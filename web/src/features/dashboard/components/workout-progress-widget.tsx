'use client';

import { Dumbbell } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardSummary } from '@/features/dashboard/api/use-dashboard-summary';

export function WorkoutProgressWidget() {
  const t = useTranslations('dashboard.widgets.workouts');
  const summary = useDashboardSummary();

  if (summary.isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-1/3" />
        </CardContent>
      </Card>
    );
  }

  if (summary.isError) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-text">{t('title')}</h2>
        </CardHeader>
        <CardContent>
          <Button onClick={() => summary.refetch()}>{t('retry')}</Button>
        </CardContent>
      </Card>
    );
  }

  const workouts = summary.data?.workouts;
  if (!workouts?.known) {
    return (
      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
            <Dumbbell className="size-5" aria-hidden />
            {t('emptyTitle')}
          </h2>
          <CardDescription>{t('emptyDescription')}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Dumbbell className="size-5" aria-hidden />
          {t('title')}
        </h2>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="font-numeric text-2xl text-text">
          {t('today', { count: workouts.completedToday })}
        </p>
        <p className="text-sm text-text-secondary">
          {t('week', {
            completed: workouts.completedThisWeek,
            target: workouts.weeklyTarget,
          })}
        </p>
      </CardContent>
    </Card>
  );
}
