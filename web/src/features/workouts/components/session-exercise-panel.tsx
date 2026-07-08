'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { SessionExercise } from '../api/types';
import { useLogSet } from '../api/use-workout-session';
import { useWorkoutSessionStore } from '../stores/workout-session-store';
import { SetEntryForm } from './set-entry-form';
import { SetRow } from './set-row';

type SessionExercisePanelProps = {
  workoutId: string;
  exercise: SessionExercise;
  isActive: boolean;
  onSelect: () => void;
};

export function SessionExercisePanel({
  workoutId,
  exercise,
  isActive,
  onSelect,
}: SessionExercisePanelProps) {
  const t = useTranslations('workouts.session');
  const logSet = useLogSet(workoutId);
  const { pendingSets, removePendingSet } = useWorkoutSessionStore();
  const exercisePendingSets = pendingSets.filter(
    (set) => set.exerciseId === exercise.exerciseId,
  );

  const retryPendingSet = async (clientId: string) => {
    const pending = exercisePendingSets.find((set) => set.clientId === clientId);
    if (!pending) return;

    try {
      await logSet.mutateAsync({
        exerciseId: pending.exerciseId,
        reps: pending.reps,
        weight: pending.weight,
      });
      removePendingSet(clientId);
    } catch {
      // Keep in queue for another retry
    }
  };

  return (
    <Card
      className={isActive ? 'ring-2 ring-primary' : undefined}
      interactive
    >
      <button
        type="button"
        className="flex w-full min-h-11 flex-col gap-2 text-start"
        onClick={onSelect}
        aria-expanded={isActive}
      >
        <CardHeader>
          <CardTitle className="text-base">{exercise.name}</CardTitle>
          <CardDescription>
            {exercise.exerciseAvailable === false && (
              <span className="text-warning">{t('exerciseUnavailable')}</span>
            )}
            {exercise.exerciseAvailable !== false &&
              t('setsCompleted', { count: exercise.sets.length })}
          </CardDescription>
        </CardHeader>
      </button>

      {isActive && (
        <CardContent className="flex flex-col gap-4">
          {exercise.sets.length > 0 && (
            <div className="flex flex-col gap-2">
              {exercise.sets.map((set, index) => (
                <SetRow key={set.id} set={set} index={index} />
              ))}
            </div>
          )}

          {exercisePendingSets.length > 0 && (
            <div className="flex flex-col gap-2 rounded-md border border-warning/30 bg-warning/5 p-3">
              <p className="text-sm font-medium text-text">{t('pendingSetsTitle')}</p>
              {exercisePendingSets.map((pending) => (
                <div
                  key={pending.clientId}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-sm text-text-secondary">
                    {t('pendingSetSummary', {
                      reps: pending.reps,
                      weight: pending.weight,
                    })}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      loading={logSet.isPending}
                      onClick={() => void retryPendingSet(pending.clientId)}
                      className="min-h-11"
                    >
                      {t('retryPendingSet')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removePendingSet(pending.clientId)}
                      className="min-h-11"
                    >
                      {t('dismissPendingSet')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <SetEntryForm workoutId={workoutId} exercise={exercise} />
        </CardContent>
      )}
    </Card>
  );
}
