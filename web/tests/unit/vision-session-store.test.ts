import { describe, expect, it } from 'vitest';
import { useVisionSessionStore } from '@/features/vision/stores/vision-session-store';

describe('vision session store', () => {
  it('resets to initial state', () => {
    const store = useVisionSessionStore.getState();
    store.selectExercise('squat');
    store.setStatus('active');
    store.toggleMute();
    store.reset();
    const next = useVisionSessionStore.getState();
    expect(next.exerciseKey).toBeNull();
    expect(next.status).toBe('idle');
    expect(next.muted).toBe(false);
  });

  it('applies frame results', () => {
    useVisionSessionStore.getState().reset();
    useVisionSessionStore.getState().applyFrameResult({
      phase: 'bottom',
      reps: 3,
      holdSeconds: 0,
      cue: { code: 'shallow_depth', severity: 'minor' },
      scoreDelta: 2,
      lowConfidence: false,
    });
    const state = useVisionSessionStore.getState();
    expect(state.reps).toBe(3);
    expect(state.score).toBe(98);
    expect(state.currentCue?.code).toBe('shallow_depth');
  });
});
