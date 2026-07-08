'use client';

import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Severity } from '../engine/types';

type FeedbackBoxProps = {
  cueCode: string | null;
  severity?: Severity;
};

function SeverityIcon({ severity }: { severity: Severity }) {
  const className = 'size-5 shrink-0';
  if (severity === 'major') return <AlertCircle className={className} aria-hidden />;
  if (severity === 'minor') return <CheckCircle2 className={className} aria-hidden />;
  return <Info className={className} aria-hidden />;
}

export function FeedbackBox({ cueCode, severity = 'moderate' }: FeedbackBoxProps) {
  const t = useTranslations('vision.cues');
  if (!cueCode) return null;

  return (
    <div
      className="rounded-xl bg-primary px-4 py-3 text-white shadow-md"
      aria-live="polite"
      role="status"
    >
      <div className="flex items-center gap-2">
        <SeverityIcon severity={severity} />
        <p className="text-sm font-medium">{t(cueCode as never)}</p>
      </div>
    </div>
  );
}
