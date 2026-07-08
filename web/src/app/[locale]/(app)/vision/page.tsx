'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { SafetyDisclaimer } from '@/features/vision/components/camera-permission-state';
import { VisionExercisePicker } from '@/features/vision/components/vision-exercise-picker';

export default function VisionPage() {
  const t = useTranslations('vision');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
          <p className="text-text-secondary">{t('subtitle')}</p>
        </div>
        <Button asChild variant="secondary" className="min-h-11">
          <Link href="/vision/history">{t('historyLink')}</Link>
        </Button>
      </div>

      <SafetyDisclaimer />
      <VisionExercisePicker />
    </div>
  );
}
