import { describe, expect, it } from 'vitest';
import { createAnalyzer } from '@/features/vision/engine/rep-counter';
import { squatConfig } from '@/features/vision/engine/exercises/squat';
import {
  createLowVisibilityFrame,
  createStandingSquatFrame,
} from '../fixtures/vision/pose-frame-factory';

describe('vision rep counter', () => {
  it('does not count reps when confidence is low', () => {
    const analyzer = createAnalyzer(squatConfig);
    const result = analyzer.process(createLowVisibilityFrame(0));
    expect(result.repCommitted).toBe(false);
    expect(result.lowConfidence).toBe(true);
  });

  it('processes standing squat frames without crashing', () => {
    const analyzer = createAnalyzer(squatConfig);
    const result = analyzer.process(createStandingSquatFrame(0));
    expect(result.reps).toBe(0);
    expect(result.phase).toBeTruthy();
  });
});
