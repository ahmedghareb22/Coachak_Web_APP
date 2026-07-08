import { describe, expect, it } from 'vitest';
import {
  SUPPORTED_VISION_EXERCISES,
  isSupportedVisionExercise,
} from '@/features/vision/engine/types';

describe('vision types', () => {
  it('exports seven supported exercises', () => {
    expect(SUPPORTED_VISION_EXERCISES).toHaveLength(7);
  });

  it('validates supported exercise keys', () => {
    expect(isSupportedVisionExercise('squat')).toBe(true);
    expect(isSupportedVisionExercise('bench_press')).toBe(false);
  });
});
