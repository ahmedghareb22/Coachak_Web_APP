import { describe, expect, it } from 'vitest';
import {
  getVisionExerciseConfig,
  VISION_EXERCISE_CONFIGS,
} from '@/features/vision/engine/exercises';
import { SUPPORTED_VISION_EXERCISES } from '@/features/vision/engine/types';

describe('vision exercise registry', () => {
  it('exports all seven supported launch exercises', () => {
    expect(Object.keys(VISION_EXERCISE_CONFIGS).sort()).toEqual(
      [...SUPPORTED_VISION_EXERCISES].sort(),
    );
  });

  it('returns null for unsupported exercise keys', () => {
    expect(getVisionExerciseConfig('bench_press')).toBeNull();
  });

  it('maps plank to hold mode and others to rep mode', () => {
    expect(getVisionExerciseConfig('plank')?.mode).toBe('hold');
    expect(getVisionExerciseConfig('squat')?.mode).toBe('reps');
  });
});
