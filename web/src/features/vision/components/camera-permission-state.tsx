'use client';

import { AlertTriangle, CameraOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/i18n/navigation';
import type { CameraStatus } from '../hooks/use-camera';

type CameraPermissionStateProps = {
  status: CameraStatus;
  onRetry?: () => void;
};

export function CameraPermissionState({
  status,
  onRetry,
}: CameraPermissionStateProps) {
  const t = useTranslations('vision.camera');

  if (status === 'requesting' || status === 'idle') {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl bg-bg/80 p-6 text-center">
        <p className="text-sm text-text-secondary">{t('requesting')}</p>
      </div>
    );
  }

  if (status === 'denied' || status === 'unavailable' || status === 'ended') {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl bg-bg/90 p-6 text-center">
        <CameraOff className="size-10 text-warning" aria-hidden />
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-text">
            {status === 'denied' ? t('deniedTitle') : t('unavailableTitle')}
          </h2>
          <p className="text-sm text-text-secondary">
            {status === 'denied' ? t('deniedDescription') : t('unavailableDescription')}
          </p>
        </div>
        {onRetry && (
          <Button className="min-h-11" onClick={onRetry}>
            {t('retry')}
          </Button>
        )}
        <Button asChild variant="secondary" className="min-h-11">
          <Link href="/workouts">{t('fallbackWorkout')}</Link>
        </Button>
      </div>
    );
  }

  return null;
}

export function SafetyDisclaimer() {
  const t = useTranslations('vision');
  return (
    <div className="flex items-start gap-2 rounded-md bg-info/10 px-4 py-3 text-sm text-info">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{t('safetyDisclaimer')}</p>
    </div>
  );
}
