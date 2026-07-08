'use client';

import { Camera } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  FUTURE_VISION_EXERCISES,
  SUPPORTED_VISION_EXERCISES,
  VISION_EXERCISE_LABELS,
} from '../engine/types';

export function VisionExercisePicker() {
  const t = useTranslations('vision.picker');

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUPPORTED_VISION_EXERCISES.map((key) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Camera className="size-5 text-primary" aria-hidden />
                {t(`exercises.${key}`)}
              </CardTitle>
              <CardDescription>
                {VISION_EXERCISE_LABELS[key].mode === 'hold'
                  ? t('modeHold')
                  : t('modeReps')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="min-h-11 w-full">
                <Link href={`/vision/session/${key}`}>{t('start')}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-text-secondary">{t('comingLaterTitle')}</h2>
        <div className="flex flex-wrap gap-2">
          {FUTURE_VISION_EXERCISES.map((key) => (
            <Badge key={key} variant="default">
              {t(`future.${key}`)}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
