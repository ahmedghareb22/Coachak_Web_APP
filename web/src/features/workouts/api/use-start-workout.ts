'use client';

import { useState } from 'react';
import { useRouter } from '@/lib/i18n/navigation';
import { toApiError, getActiveWorkoutIdFromError } from '@/lib/api/errors';
import type { CreateWorkoutInput } from '../api/types';
import { useCreateWorkout } from '../api/use-workout-session';

type StartWorkoutOptions = {
  onConflict?: (activeWorkoutId: string) => void;
};

export function useStartWorkout() {
  const router = useRouter();
  const createWorkout = useCreateWorkout();
  const [conflictWorkoutId, setConflictWorkoutId] = useState<string | null>(null);

  const startWorkout = async (
    input: CreateWorkoutInput = {},
    options: StartWorkoutOptions = {},
  ) => {
    try {
      const session = await createWorkout.mutateAsync(input);
      router.push(`/workouts/session/${session.id}`);
      return session;
    } catch (error) {
      const apiError = toApiError(error, { silent: true });
      const activeId = getActiveWorkoutIdFromError(apiError.details);

      if (apiError.status === 409 && activeId) {
        setConflictWorkoutId(activeId);
        options.onConflict?.(activeId);
        return null;
      }

      throw error;
    }
  };

  const forceStartWorkout = async (input: CreateWorkoutInput = {}) => {
    const session = await createWorkout.mutateAsync({ ...input, force: true });
    setConflictWorkoutId(null);
    router.push(`/workouts/session/${session.id}`);
    return session;
  };

  return {
    startWorkout,
    forceStartWorkout,
    conflictWorkoutId,
    clearConflict: () => setConflictWorkoutId(null),
    isStarting: createWorkout.isPending,
  };
}
