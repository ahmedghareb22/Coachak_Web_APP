'use client';

import { useTranslations } from 'next-intl';

type RepCounterProps = {
  count: number;
};

export function RepCounter({ count }: RepCounterProps) {
  const t = useTranslations('vision.session');
  return (
    <div
      className="rounded-xl bg-primary px-4 py-2 text-center text-white shadow-md"
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="text-xs uppercase tracking-wide opacity-90">{t('reps')}</p>
      <p className="text-3xl font-semibold tabular-nums">{count}</p>
    </div>
  );
}
