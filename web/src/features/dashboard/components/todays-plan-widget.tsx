'use client';

import { CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDailyPlan } from '@/features/dashboard/api/use-daily-plan';

export function TodaysPlanWidget() {
  const t = useTranslations('dashboard.widgets.todaysPlan');
  const plan = useDailyPlan();

  if (plan.isLoading) {
    return (
      <Card className="md:col-span-2">
        <CardHeader>
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </CardContent>
      </Card>
    );
  }

  if (plan.isError) {
    return (
      <Card className="md:col-span-2">
        <CardHeader>
          <h2 className="text-lg font-semibold text-text">{t('title')}</h2>
        </CardHeader>
        <CardContent>
          <Button onClick={() => plan.refetch()}>{t('retry')}</Button>
        </CardContent>
      </Card>
    );
  }

  const data = plan.data;
  const meals = data?.meals ?? [];
  const hydrationTargetMl = data?.hydration?.targetMl ?? 0;
  const recoveryNotes = data?.recovery?.notes;
  const tasks = data?.tasks ?? [];

  if (!data) {
    return (
      <Card className="md:col-span-2">
        <CardHeader>
          <h2 className="text-lg font-semibold text-text">{t('emptyTitle')}</h2>
          <CardDescription>{t('emptyDescription')}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <CalendarDays className="size-5" aria-hidden />
          {t('title')}
        </h2>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm text-text-secondary">
        {data.workout ? (
          <p>
            <span className="font-medium text-text">{data.workout.title}</span>
            {' — '}
            {data.workout.focus}
          </p>
        ) : (
          <p>{t('noWorkout')}</p>
        )}
        <p>{t('meals', { count: meals.length })}</p>
        <p>{t('hydration', { ml: hydrationTargetMl })}</p>
        {recoveryNotes && <p>{recoveryNotes}</p>}
        {tasks.length > 0 && (
          <ul className="list-disc ps-5">
            {tasks.slice(0, 3).map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
