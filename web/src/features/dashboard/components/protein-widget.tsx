'use client';

import { Beef } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useDashboardSummary } from '@/features/dashboard/api/use-dashboard-summary';
import { StatWidget } from './stat-widget';

export function ProteinWidget() {
  const t = useTranslations('dashboard.widgets.protein');
  const summary = useDashboardSummary();

  return (
    <StatWidget
      title={t('title')}
      description={t('description')}
      icon={Beef}
      metric={summary.data?.protein}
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
