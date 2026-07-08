'use client';

import { useTranslations } from 'next-intl';
import type { WorkoutSet } from '../api/types';

type SetRowProps = {
  set: WorkoutSet;
  index: number;
};

export function SetRow({ set, index }: SetRowProps) {
  const t = useTranslations('workouts.session');
  const weightLabel =
    set.weight === 0
      ? t('bodyweight')
      : t('setSummary', { reps: set.reps, weight: set.weight });

  return (
    <div className="flex min-h-11 items-center justify-between rounded-md bg-surface-2 px-4 py-2 text-sm">
      <span className="font-medium text-text-secondary">
        {t('setNumber', { number: index + 1 })}
      </span>
      <span className="font-numeric text-text">
        {set.weight === 0
          ? t('setSummaryBodyweight', { reps: set.reps })
          : weightLabel}
      </span>
    </div>
  );
}
