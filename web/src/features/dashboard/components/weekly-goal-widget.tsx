'use client';

import { Target } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useDashboardSummary } from '@/features/dashboard/api/use-dashboard-summary';
import { StatWidget } from './stat-widget';

export function WeeklyGoalWidget() {
  const t = useTranslations('dashboard.widgets.weeklyGoal');
  const summary = useDashboardSummary();

  return (
    <StatWidget
      title={t('title')}
      description={t('description')}
      icon={Target}
      metric={summary.data?.weeklyGoal}
      isLoading={summary.isLoading}
      isError={summary.isError}
      error={summary.error as never}
      onRetry={() => summary.refetch()}
      emptyTitle={t('emptyTitle')}
      emptyDescription={t('emptyDescription')}
      ariaLabel={t('ariaLabel')}
    />
  );
}
