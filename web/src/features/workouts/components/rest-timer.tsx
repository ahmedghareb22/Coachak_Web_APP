'use client';

import { useEffect } from 'react';
import { Minus, Pause, Play, Plus, SkipForward } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useWorkoutSessionStore } from '../stores/workout-session-store';

export function RestTimer() {
  const t = useTranslations('workouts.session.restTimer');
  const prefersReducedMotion = useReducedMotion();
  const {
    restSecondsRemaining,
    restTimerActive,
    defaultRestSeconds,
    tickRestTimer,
    stopRestTimer,
    startRestTimer,
    adjustRestTimer,
  } = useWorkoutSessionStore();

  useEffect(() => {
    if (!restTimerActive || prefersReducedMotion) return;
    const interval = window.setInterval(() => tickRestTimer(), 1000);
    return () => window.clearInterval(interval);
  }, [restTimerActive, prefersReducedMotion, tickRestTimer]);

  if (!restTimerActive && restSecondsRemaining === 0) {
    return null;
  }

  const progress =
    defaultRestSeconds > 0
      ? ((defaultRestSeconds - restSecondsRemaining) / defaultRestSeconds) * 100
      : 0;

  const minutes = Math.floor(restSecondsRemaining / 60);
  const seconds = restSecondsRemaining % 60;
  const display = prefersReducedMotion
    ? t('reducedMotionLabel')
    : `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="flex-row items-center justify-between gap-4">
        <CardTitle>{t('title')}</CardTitle>
        <span
          className="font-numeric text-2xl font-semibold text-primary"
          aria-live="polite"
          aria-atomic="true"
        >
          {display}
        </span>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Progress value={progress} aria-label={t('title')} />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            className="min-h-11"
            leftIcon={<Minus className="size-4" aria-hidden />}
            onClick={() => adjustRestTimer(-15)}
            aria-label={t('decrease')}
          >
            -15s
          </Button>
          <Button
            variant="secondary"
            className="min-h-11"
            leftIcon={
              restTimerActive ? (
                <Pause className="size-4" aria-hidden />
              ) : (
                <Play className="size-4" aria-hidden />
              )
            }
            onClick={() =>
              restTimerActive
                ? useWorkoutSessionStore.setState({ restTimerActive: false })
                : startRestTimer(restSecondsRemaining || undefined)
            }
          >
            {restTimerActive ? t('pause') : t('resume')}
          </Button>
          <Button
            variant="secondary"
            className="min-h-11"
            leftIcon={<Plus className="size-4" aria-hidden />}
            onClick={() => adjustRestTimer(15)}
            aria-label={t('increase')}
          >
            +15s
          </Button>
          <Button
            variant="ghost"
            className="min-h-11"
            leftIcon={<SkipForward className="size-4" aria-hidden />}
            onClick={() => stopRestTimer()}
          >
            {t('skip')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
