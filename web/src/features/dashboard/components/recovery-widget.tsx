'use client';

import { HeartPulse, Minus, TrendingDown, TrendingUp } from 'lucide-react';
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

export function RecoveryWidget() {
  const t = useTranslations('dashboard.widgets.recovery');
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

  const recovery = summary.data?.recovery;
  if (!recovery?.known || recovery.latestScore == null) {
    return (
      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
            <HeartPulse className="size-5" aria-hidden />
            {t('emptyTitle')}
          </h2>
          <CardDescription>{t('emptyDescription')}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const TrendIcon =
    recovery.trend === 'up'
      ? TrendingUp
      : recovery.trend === 'down'
        ? TrendingDown
        : Minus;

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <HeartPulse className="size-5" aria-hidden />
          {t('title')}
        </h2>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-3">
        <p className="font-numeric text-2xl text-text">{recovery.latestScore}</p>
        {recovery.trend && (
          <span className="inline-flex items-center gap-1 text-sm text-text-secondary">
            <TrendIcon className="size-4" aria-hidden />
            {t(`trend.${recovery.trend}`)}
          </span>
        )}
      </CardContent>
    </Card>
  );
}
