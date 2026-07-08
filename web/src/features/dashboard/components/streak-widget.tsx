'use client';

import { Zap } from 'lucide-react';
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

export function StreakWidget() {
  const t = useTranslations('dashboard.widgets.streak');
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

  const streak = summary.data?.streak;
  if (!streak?.known || streak.currentDays === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
            <Zap className="size-5" aria-hidden />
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
          <Zap className="size-5" aria-hidden />
          {t('title')}
        </h2>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="font-numeric text-2xl text-text">
          {t('days', { count: streak.currentDays })}
        </p>
      </CardContent>
    </Card>
  );
}
