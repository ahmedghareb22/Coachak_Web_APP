import { describe, expect, it } from 'vitest';
import { angleAtJoint, clamp } from '@/features/vision/engine/angles';
import { createPoseFrame } from '../fixtures/vision/pose-frame-factory';

describe('vision angles', () => {
  it('clamps values', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
  });

  it('computes a right angle', () => {
    const frame = createPoseFrame({
      0: { x: 0, y: 0, z: 0, visibility: 1 },
      1: { x: 1, y: 0, z: 0, visibility: 1 },
      2: { x: 1, y: 1, z: 0, visibility: 1 },
    });
    const angle = angleAtJoint(frame, 0, 1, 2);
    expect(angle).toBeCloseTo(90, 0);
  });
});
