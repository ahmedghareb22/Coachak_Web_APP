import { averageAngle } from '../angles';
import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const LEG_LANDMARKS = [
  POSE_LANDMARK.LEFT_HIP,
  POSE_LANDMARK.RIGHT_HIP,
  POSE_LANDMARK.LEFT_KNEE,
  POSE_LANDMARK.RIGHT_KNEE,
  POSE_LANDMARK.LEFT_ANKLE,
  POSE_LANDMARK.RIGHT_ANKLE,
];

function frontKneeAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_KNEE, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_KNEE, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

// BOTTOM_ENTRY is the relaxed depth needed to count the rep; IDEAL_DEPTH is
// the stricter full range-of-motion target used for the "go lower" cue.
const BOTTOM_ENTRY = 120;
const IDEAL_DEPTH = 95;

export const lungeConfig: VisionExerciseConfig = {
  key: 'lunge',
  mode: 'reps',
  requiredLandmarks: LEG_LANDMARKS,
  minVisibility: 0.5,
  phases: [
    { name: 'standing', enter: (ctx) => frontKneeAngle(ctx) >= 150 },
    { name: 'bottom', enter: (ctx) => frontKneeAngle(ctx) <= BOTTOM_ENTRY },
  ],
  repCycle: ['standing', 'bottom', 'standing'],
  rules: [
    {
      code: 'shallow_lunge',
      severity: 'minor',
      evaluate: (ctx) =>
        ctx.prevPhase === 'bottom' &&
        frontKneeAngle(ctx) > IDEAL_DEPTH &&
        frontKneeAngle(ctx) <= BOTTOM_ENTRY,
    },
    {
      code: 'knee_too_forward',
      severity: 'moderate',
      evaluate: (ctx) => {
        const knee = ctx.frame.landmarks[POSE_LANDMARK.LEFT_KNEE];
        const ankle = ctx.frame.landmarks[POSE_LANDMARK.LEFT_ANKLE];
        return Boolean(knee && ankle && knee.x > ankle.x + 0.05);
      },
    },
    {
      code: 'torso_lean',
      severity: 'minor',
      evaluate: (ctx) => {
        const shoulder = ctx.frame.landmarks[POSE_LANDMARK.LEFT_SHOULDER];
        const hip = ctx.frame.landmarks[POSE_LANDMARK.LEFT_HIP];
        return Boolean(shoulder && hip && shoulder.x < hip.x - 0.05);
      },
    },
  ],
  cueCodes: [
    'shallow_lunge',
    'knee_too_forward',
    'torso_lean',
    'out_of_frame',
    'great_form',
  ],
};
