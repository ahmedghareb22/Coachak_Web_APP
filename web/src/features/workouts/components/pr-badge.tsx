'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { NewPersonalRecord } from '../api/types';

type PrBadgeProps = {
  record: NewPersonalRecord;
};

export function PrBadge({ record }: PrBadgeProps) {
  const t = useTranslations('workouts.personalRecords');

  return (
    <Badge variant="new" className="gap-1">
      {t(`metrics.${record.metric}`)}: {record.value}
      {record.previousValue !== null && (
        <span className="text-text-muted">
          ({t('previous', { value: record.previousValue })})
        </span>
      )}
    </Badge>
  );
}
