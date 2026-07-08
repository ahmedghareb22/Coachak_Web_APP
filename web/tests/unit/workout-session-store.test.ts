import { describe, expect, it } from 'vitest';
import { useWorkoutSessionStore } from '@/features/workouts/stores/workout-session-store';

describe('workout-session-store', () => {
  it('starts and stops rest timer', () => {
    useWorkoutSessionStore.getState().resetSession();
    useWorkoutSessionStore.getState().startRestTimer(60);
    expect(useWorkoutSessionStore.getState().restTimerActive).toBe(true);
    expect(useWorkoutSessionStore.getState().restSecondsRemaining).toBe(60);
    useWorkoutSessionStore.getState().stopRestTimer();
    expect(useWorkoutSessionStore.getState().restTimerActive).toBe(false);
  });

  it('queues and clears pending sets', () => {
    useWorkoutSessionStore.getState().resetSession();
    useWorkoutSessionStore.getState().addPendingSet({
      exerciseId: 'ex-1',
      reps: 10,
      weight: 50,
    });
    expect(useWorkoutSessionStore.getState().pendingSets).toHaveLength(1);
    const clientId = useWorkoutSessionStore.getState().pendingSets[0]?.clientId;
    expect(clientId).toBeTruthy();
    useWorkoutSessionStore.getState().removePendingSet(clientId!);
    expect(useWorkoutSessionStore.getState().pendingSets).toHaveLength(0);
  });

  it('adjusts rest timer seconds', () => {
    useWorkoutSessionStore.getState().resetSession();
    useWorkoutSessionStore.getState().startRestTimer(60);
    useWorkoutSessionStore.getState().adjustRestTimer(-15);
    expect(useWorkoutSessionStore.getState().restSecondsRemaining).toBe(45);
  });
});
