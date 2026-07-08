import { describe, expect, it } from 'vitest';
import { advanceRepCycle, resolvePhase } from '@/features/vision/engine/state-machine';
import type { FrameContext } from '@/features/vision/engine/types';

function ctx(phase: string, kneeAngle: number): FrameContext {
  return {
    prevPhase: phase,
    frame: { landmarks: [], timestamp: 0 },
    angle: () => kneeAngle,
    distance: () => 0,
  };
}

describe('vision state machine', () => {
  const phases = [
    { name: 'standing', enter: (c: FrameContext) => c.angle(0, 0, 0) >= 150 },
    { name: 'bottom', enter: (c: FrameContext) => c.angle(0, 0, 0) <= 110 },
  ];

  it('advances to the next matching phase', () => {
    expect(resolvePhase(phases, ctx('standing', 100), 'standing')).toBe('bottom');
  });

  it('keeps the current phase when no transition matches', () => {
    expect(resolvePhase(phases, ctx('standing', 160), 'standing')).toBe('standing');
  });

  it('completes a rep cycle when phases match the configured order', () => {
    const cycle = ['standing', 'descending', 'bottom', 'ascending', 'standing'];
    let progress: string[] = [cycle[0]!];
    let prev = 'standing';
    let completed = false;

    for (const phase of ['descending', 'bottom', 'ascending', 'standing'] as const) {
      const result = advanceRepCycle(cycle, progress, phase, prev);
      progress = result.progress;
      completed = result.completed;
      prev = phase;
    }

    expect(completed).toBe(true);
    expect(progress).toEqual([]);
  });

  it('does not advance the rep cycle when the phase is unchanged', () => {
    const result = advanceRepCycle(['standing', 'bottom', 'standing'], ['bottom'], 'bottom', 'bottom');
    expect(result.completed).toBe(false);
    expect(result.progress).toEqual(['bottom']);
  });
});
