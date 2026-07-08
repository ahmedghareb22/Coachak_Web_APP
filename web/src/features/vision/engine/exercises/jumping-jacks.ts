import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const FULL_BODY = [
  POSE_LANDMARK.LEFT_WRIST,
  POSE_LANDMARK.RIGHT_WRIST,
  POSE_LANDMARK.LEFT_ANKLE,
  POSE_LANDMARK.RIGHT_ANKLE,
  POSE_LANDMARK.LEFT_SHOULDER,
  POSE_LANDMARK.RIGHT_SHOULDER,
];

function handSpread(ctx: FrameContext) {
  const lw = ctx.frame.landmarks[POSE_LANDMARK.LEFT_WRIST];
  const rw = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_WRIST];
  if (!lw || !rw) return 0;
  return Math.abs(lw.x - rw.x);
}

function footSpread(ctx: FrameContext) {
  const la = ctx.frame.landmarks[POSE_LANDMARK.LEFT_ANKLE];
  const ra = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_ANKLE];
  if (!la || !ra) return 0;
  return Math.abs(la.x - ra.x);
}

// OPEN_ENTRY_* are the relaxed spreads needed to count the rep; IDEAL_* are
// the stricter full range-of-motion targets used for the "raise/jump wider" cues.
const OPEN_ENTRY_HAND = 0.28;
const OPEN_ENTRY_FOOT = 0.15;
const IDEAL_HAND = 0.35;
const IDEAL_FOOT = 0.2;

export const jumpingJacksConfig: VisionExerciseConfig = {
  key: 'jumping_jacks',
  mode: 'reps',
  requiredLandmarks: FULL_BODY,
  minVisibility: 0.5,
  phases: [
    { name: 'closed', enter: (ctx) => handSpread(ctx) < 0.15 && footSpread(ctx) < 0.12 },
    { name: 'opening', enter: (ctx) => handSpread(ctx) >= 0.15 && handSpread(ctx) < OPEN_ENTRY_HAND },
    { name: 'open', enter: (ctx) => handSpread(ctx) >= OPEN_ENTRY_HAND && footSpread(ctx) >= OPEN_ENTRY_FOOT },
    { name: 'closing', enter: (ctx) =>
      ctx.prevPhase === 'open' && handSpread(ctx) < OPEN_ENTRY_HAND && handSpread(ctx) >= 0.15 },
  ],
  repCycle: ['closed', 'opening', 'open', 'closing', 'closed'],
  rules: [
    {
      code: 'partial_arm_raise',
      severity: 'minor',
      evaluate: (ctx) => ctx.prevPhase === 'open' && handSpread(ctx) < IDEAL_HAND,
    },
    {
      code: 'narrow_jump',
      severity: 'minor',
      evaluate: (ctx) => ctx.prevPhase === 'open' && footSpread(ctx) < IDEAL_FOOT,
    },
    {
      code: 'asymmetric',
      severity: 'moderate',
      evaluate: (ctx) => {
        const lw = ctx.frame.landmarks[POSE_LANDMARK.LEFT_WRIST];
        const rw = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_WRIST];
        const ls = ctx.frame.landmarks[POSE_LANDMARK.LEFT_SHOULDER];
        const rs = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_SHOULDER];
        if (!lw || !rw || !ls || !rs) return false;
        const leftRaise = ls.y - lw.y;
        const rightRaise = rs.y - rw.y;
        return Math.abs(leftRaise - rightRaise) > 0.08;
      },
    },
  ],
  cueCodes: [
    'partial_arm_raise',
    'narrow_jump',
    'asymmetric',
    'out_of_frame',
    'great_form',
  ],
};
