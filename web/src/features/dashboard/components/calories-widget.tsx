'use client';

import { Flame } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useDashboardSummary } from '@/features/dashboard/api/use-dashboard-summary';
import { StatWidget } from './stat-widget';

export function CaloriesWidget() {
  const t = useTranslations('dashboard.widgets.calories');
  const summary = useDashboardSummary();

  return (
    <StatWidget
      title={t('title')}
      description={t('description')}
      icon={Flame}
      metric={summary.data?.calories}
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
