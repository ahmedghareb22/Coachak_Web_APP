import { describe, expect, it } from 'vitest';
import { prioritizeCue, scoreDeltaForSeverity } from '@/features/vision/engine/feedback';

describe('vision feedback', () => {
  it('prioritizes major cues over minor cues', () => {
    const cue = prioritizeCue(
      [
        { code: 'minor', severity: 'minor', evaluate: () => true },
        { code: 'major', severity: 'major', evaluate: () => true },
      ],
      null,
      1000,
      0,
    );
    expect(cue?.code).toBe('major');
  });

  it('maps severity to score deltas', () => {
    expect(scoreDeltaForSeverity('minor')).toBe(2);
    expect(scoreDeltaForSeverity('moderate')).toBe(5);
    expect(scoreDeltaForSeverity('major')).toBe(10);
  });
});
