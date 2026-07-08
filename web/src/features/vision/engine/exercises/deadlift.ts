import { averageAngle } from '../angles';
import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const BACK_CHAIN = [
  POSE_LANDMARK.LEFT_SHOULDER,
  POSE_LANDMARK.RIGHT_SHOULDER,
  POSE_LANDMARK.LEFT_HIP,
  POSE_LANDMARK.RIGHT_HIP,
  POSE_LANDMARK.LEFT_KNEE,
  POSE_LANDMARK.RIGHT_KNEE,
];

function hipAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_KNEE],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_KNEE],
  );
}

function backAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

// BOTTOM_ENTRY is the relaxed hip-hinge needed to count the rep; IDEAL_HINGE
// is the stricter full range-of-motion target used for the "hinge more" cue.
const BOTTOM_ENTRY = 135;
const IDEAL_HINGE = 115;

export const deadliftConfig: VisionExerciseConfig = {
  key: 'deadlift',
  mode: 'reps',
  requiredLandmarks: BACK_CHAIN,
  minVisibility: 0.5,
  phases: [
    { name: 'standing', enter: (ctx) => hipAngle(ctx) >= 160 },
    { name: 'descending', enter: (ctx) => hipAngle(ctx) < 160 && hipAngle(ctx) > BOTTOM_ENTRY },
    { name: 'bottom', enter: (ctx) => hipAngle(ctx) <= BOTTOM_ENTRY },
    { name: 'ascending', enter: (ctx) =>
      ctx.prevPhase === 'bottom' && hipAngle(ctx) > BOTTOM_ENTRY && hipAngle(ctx) < 160 },
  ],
  repCycle: ['standing', 'descending', 'bottom', 'ascending', 'standing'],
  rules: [
    {
      code: 'rounded_back',
      severity: 'major',
      evaluate: (ctx) => backAngle(ctx) < 155,
    },
    {
      code: 'hips_rise_fast',
      severity: 'moderate',
      evaluate: (ctx) => {
        const shoulder = ctx.frame.landmarks[POSE_LANDMARK.LEFT_SHOULDER];
        const hip = ctx.frame.landmarks[POSE_LANDMARK.LEFT_HIP];
        return Boolean(shoulder && hip && hip.y < shoulder.y - 0.08);
      },
    },
    {
      code: 'insufficient_hinge',
      severity: 'minor',
      evaluate: (ctx) =>
        ctx.prevPhase === 'bottom' &&
        hipAngle(ctx) > IDEAL_HINGE &&
        hipAngle(ctx) <= BOTTOM_ENTRY,
    },
  ],
  cueCodes: [
    'rounded_back',
    'hips_rise_fast',
    'insufficient_hinge',
    'out_of_frame',
    'great_form',
  ],
};
