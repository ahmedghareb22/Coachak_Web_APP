'use client';

import { useTranslations } from 'next-intl';
import { useSessionStore } from '@/stores/session-store';
import type { DashboardSummary } from '@/features/dashboard/api/types';

type GreetingHeaderProps = {
  summary?: DashboardSummary;
};

export function GreetingHeader({ summary }: GreetingHeaderProps) {
  const t = useTranslations('dashboard');
  const user = useSessionStore((s) => s.user);
  const name = summary?.greeting.name ?? user?.fullName ?? t('greeting.fallbackName');
  const partOfDay = summary?.greeting.partOfDay ?? 'morning';

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-3xl font-semibold text-text">
        {t(`greeting.${partOfDay}`, { name })}
      </h1>
      <p className="text-text-secondary">{t('subtitle')}</p>
    </div>
  );
}
