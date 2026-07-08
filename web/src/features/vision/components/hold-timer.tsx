'use client';

import { useTranslations } from 'next-intl';

type HoldTimerProps = {
  seconds: number;
};

export function HoldTimer({ seconds }: HoldTimerProps) {
  const t = useTranslations('vision.session');
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const label = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div
      className="rounded-xl bg-primary px-4 py-2 text-center text-white shadow-md"
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="text-xs uppercase tracking-wide opacity-90">{t('hold')}</p>
      <p className="text-3xl font-semibold tabular-nums">{label}</p>
    </div>
  );
}
