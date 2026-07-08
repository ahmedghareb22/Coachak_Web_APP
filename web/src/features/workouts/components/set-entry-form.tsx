'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { toApiError } from '@/lib/api/errors';
import type { SessionExercise } from '../api/types';
import { useLogSet } from '../api/use-workout-session';
import { useWorkoutSessionStore } from '../stores/workout-session-store';

type SetEntryFormProps = {
  workoutId: string;
  exercise: SessionExercise;
};

export function SetEntryForm({ workoutId, exercise }: SetEntryFormProps) {
  const t = useTranslations('workouts.session');
  const logSet = useLogSet(workoutId);
  const { startRestTimer, setRecentPersonalRecords, addPendingSet } =
    useWorkoutSessionStore();

  const defaults = exercise.plannedDefaults;
  const [reps, setReps] = useState(String(defaults?.reps ?? ''));
  const [weight, setWeight] = useState(String(defaults?.weight ?? ''));

  const parsedWeight = weight ? Number.parseFloat(weight) : 0;
  const showBodyweightHint = !weight || parsedWeight === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedReps = Number.parseInt(reps, 10);
    if (!parsedReps || parsedReps < 1) return;

    const payload = {
      exerciseId: exercise.exerciseId,
      reps: parsedReps,
      weight: parsedWeight,
    };

    try {
      const result = await logSet.mutateAsync(payload);
      if (result.newPersonalRecords.length > 0) {
        setRecentPersonalRecords(result.newPersonalRecords);
      }
      startRestTimer();
      setReps(String(defaults?.reps ?? parsedReps));
      setWeight(String(defaults?.weight ?? parsedWeight));
    } catch (error) {
      addPendingSet(payload);
      toApiError(error, { silent: true });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Field
          label={t('reps')}
          type="number"
          inputMode="numeric"
          min={1}
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          required
        />
        <div className="flex flex-col gap-2">
          <Field
            label={t('weight')}
            type="number"
            inputMode="decimal"
            min={0}
            step="0.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          {showBodyweightHint && (
            <p className="text-xs text-text-muted">{t('bodyweightHint')}</p>
          )}
        </div>
      </div>
      <Button type="submit" loading={logSet.isPending} className="w-full min-h-11">
        {t('logSet')}
      </Button>
    </form>
  );
}
