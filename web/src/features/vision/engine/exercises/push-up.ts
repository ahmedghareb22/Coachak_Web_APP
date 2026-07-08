import { averageAngle } from '../angles';
import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const UPPER_BODY = [
  POSE_LANDMARK.LEFT_SHOULDER,
  POSE_LANDMARK.RIGHT_SHOULDER,
  POSE_LANDMARK.LEFT_ELBOW,
  POSE_LANDMARK.RIGHT_ELBOW,
  POSE_LANDMARK.LEFT_HIP,
  POSE_LANDMARK.RIGHT_HIP,
];

function elbowAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_ELBOW, POSE_LANDMARK.LEFT_WRIST],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_ELBOW, POSE_LANDMARK.RIGHT_WRIST],
  );
}

function bodyAlignment(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

// DOWN_ENTRY is the relaxed depth needed to count the rep; IDEAL_DEPTH is
// the stricter full range-of-motion target used for the "go lower" cue.
const DOWN_ENTRY = 120;
const IDEAL_DEPTH = 95;

export const pushUpConfig: VisionExerciseConfig = {
  key: 'push_up',
  mode: 'reps',
  requiredLandmarks: UPPER_BODY,
  minVisibility: 0.5,
  phases: [
    { name: 'top', enter: (ctx) => elbowAngle(ctx) >= 150 },
    { name: 'down', enter: (ctx) => elbowAngle(ctx) <= DOWN_ENTRY },
  ],
  repCycle: ['top', 'down', 'top'],
  rules: [
    {
      code: 'half_rep',
      severity: 'minor',
      evaluate: (ctx) =>
        ctx.prevPhase === 'down' &&
        elbowAngle(ctx) > IDEAL_DEPTH &&
        elbowAngle(ctx) <= DOWN_ENTRY,
    },
    {
      code: 'bent_hips',
      severity: 'moderate',
      evaluate: (ctx) => bodyAlignment(ctx) < 160,
    },
  ],
  cueCodes: ['half_rep', 'bent_hips', 'out_of_frame', 'great_form'],
};
