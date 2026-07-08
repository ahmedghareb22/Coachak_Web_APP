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

function kneeAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_KNEE, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_KNEE, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

// Rep completion only requires reaching BOTTOM_ENTRY depth so reps with
// imperfect form still count; IDEAL_DEPTH is the stricter target used to
// flag a "go lower" mistake without blocking the rep itself.
const BOTTOM_ENTRY = 130;
const IDEAL_DEPTH = 100;

export const squatConfig: VisionExerciseConfig = {
  key: 'squat',
  mode: 'reps',
  requiredLandmarks: LEG_LANDMARKS,
  minVisibility: 0.5,
  phases: [
    {
      name: 'standing',
      enter: (ctx) => kneeAngle(ctx) >= 150,
    },
    {
      name: 'descending',
      enter: (ctx) => kneeAngle(ctx) < 150 && kneeAngle(ctx) > BOTTOM_ENTRY,
    },
    {
      name: 'bottom',
      enter: (ctx) => kneeAngle(ctx) <= BOTTOM_ENTRY,
    },
    {
      name: 'ascending',
      enter: (ctx) =>
        ctx.prevPhase === 'bottom' &&
        kneeAngle(ctx) > BOTTOM_ENTRY &&
        kneeAngle(ctx) < 150,
    },
  ],
  repCycle: ['standing', 'descending', 'bottom', 'ascending', 'standing'],
  rules: [
    {
      code: 'shallow_depth',
      severity: 'minor',
      evaluate: (ctx) =>
        ctx.prevPhase === 'bottom' &&
        kneeAngle(ctx) > IDEAL_DEPTH &&
        kneeAngle(ctx) <= BOTTOM_ENTRY,
    },
    {
      code: 'knees_inward',
      severity: 'moderate',
      evaluate: (ctx) => {
        const lk = ctx.frame.landmarks[POSE_LANDMARK.LEFT_KNEE];
        const rk = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_KNEE];
        const la = ctx.frame.landmarks[POSE_LANDMARK.LEFT_ANKLE];
        const ra = ctx.frame.landmarks[POSE_LANDMARK.RIGHT_ANKLE];
        if (!lk || !rk || !la || !ra) return false;
        return lk.x < la.x - 0.02 || rk.x > ra.x + 0.02;
      },
    },
  ],
  cueCodes: ['shallow_depth', 'knees_inward', 'rounded_back', 'out_of_frame', 'great_form'],
};
