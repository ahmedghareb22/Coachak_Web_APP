import { describe, expect, it } from 'vitest';
import { averageAngle } from '@/features/vision/engine/angles';
import { createAnalyzer } from '@/features/vision/engine/rep-counter';
import { squatConfig } from '@/features/vision/engine/exercises/squat';
import { POSE_LANDMARK } from '@/features/vision/engine/landmarks';
import {
  createLowVisibilityFrame,
  createSquatBottomFrame,
  createSquatDeepBottomFrame,
  createSquatDescendingFrame,
  createSquatShallowBottomFrame,
  createStandingSquatFrame,
} from '../fixtures/vision/pose-frame-factory';

function kneeAngle(frame: ReturnType<typeof createStandingSquatFrame>) {
  return averageAngle(
    frame,
    [POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_KNEE, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_KNEE, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

describe('squat analyzer', () => {
  it('pauses counting when visibility is low', () => {
    const analyzer = createAnalyzer(squatConfig);
    const result = analyzer.process(createLowVisibilityFrame(100));
    expect(result.lowConfidence).toBe(true);
    expect(result.cue?.code).toBe('out_of_frame');
    expect(result.reps).toBe(0);
  });

  it('uses fixture knee angles in expected squat ranges', () => {
    expect(kneeAngle(createStandingSquatFrame())).toBeGreaterThanOrEqual(150);
    expect(kneeAngle(createSquatDescendingFrame())).toBeGreaterThan(110);
    expect(kneeAngle(createSquatDescendingFrame())).toBeLessThan(150);
    expect(kneeAngle(createSquatBottomFrame())).toBeLessThanOrEqual(110);
  });

  it('counts one rep after a full standing-bottom-standing cycle', () => {
    const analyzer = createAnalyzer(squatConfig);
    const phases: string[] = [];
    for (const frame of [
      createStandingSquatFrame(0),
      createSquatDescendingFrame(100),
      createSquatBottomFrame(200),
      createSquatDescendingFrame(300),
      createStandingSquatFrame(400),
    ]) {
      phases.push(analyzer.process(frame).phase);
    }

    expect(phases).toEqual([
      'standing',
      'descending',
      'bottom',
      'ascending',
      'standing',
    ]);
    expect(analyzer.summary().reps).toBe(1);
  });

  it('does not count a shallow partial rep', () => {
    const analyzer = createAnalyzer(squatConfig);
    analyzer.process(createStandingSquatFrame(0));
    analyzer.process(createSquatDescendingFrame(100));
    const partial = analyzer.process(createSquatDescendingFrame(200));

    expect(partial.reps).toBe(0);
    expect(partial.repCommitted).toBe(false);
  });

  it('still counts a rep with imperfect depth and reports it as a mistake', () => {
    const analyzer = createAnalyzer(squatConfig);
    analyzer.process(createStandingSquatFrame(0));
    analyzer.process(createSquatDescendingFrame(100));
    analyzer.process(createSquatShallowBottomFrame(200));
    const atBottom = analyzer.process(createSquatShallowBottomFrame(250));
    analyzer.process(createSquatDescendingFrame(300));
    const final = analyzer.process(createStandingSquatFrame(400));

    expect(atBottom.cue?.code).toBe('shallow_depth');
    expect(final.repCommitted).toBe(true);
    expect(analyzer.summary().reps).toBe(1);
    expect(
      analyzer.summary().topErrors.some((error) => error.code === 'shallow_depth'),
    ).toBe(true);
  });

  it('gives positive feedback for a full-depth, mistake-free rep', () => {
    const analyzer = createAnalyzer(squatConfig);
    analyzer.process(createStandingSquatFrame(0));
    analyzer.process(createSquatDescendingFrame(100));
    analyzer.process(createSquatDeepBottomFrame(200));
    analyzer.process(createSquatDeepBottomFrame(250));
    analyzer.process(createSquatDescendingFrame(300));
    const final = analyzer.process(createStandingSquatFrame(400));

    expect(final.repCommitted).toBe(true);
    expect(final.cue?.code).toBe('great_form');
    expect(
      analyzer.summary().topErrors.some((error) => error.code === 'shallow_depth'),
    ).toBe(false);
  });
});
