import { averageAngle } from '../angles';
import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const ARM_LANDMARKS = [
  POSE_LANDMARK.LEFT_SHOULDER,
  POSE_LANDMARK.RIGHT_SHOULDER,
  POSE_LANDMARK.LEFT_ELBOW,
  POSE_LANDMARK.RIGHT_ELBOW,
  POSE_LANDMARK.LEFT_WRIST,
  POSE_LANDMARK.RIGHT_WRIST,
];

function elbowAngle(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_ELBOW, POSE_LANDMARK.LEFT_WRIST],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_ELBOW, POSE_LANDMARK.RIGHT_WRIST],
  );
}

// TOP_ENTRY is the relaxed curl-top needed to count the rep; IDEAL_TOP is
// the stricter full range-of-motion target used for the "use full range" cue.
const TOP_ENTRY = 80;
const IDEAL_TOP = 65;

export const bicepsCurlConfig: VisionExerciseConfig = {
  key: 'biceps_curl',
  mode: 'reps',
  requiredLandmarks: ARM_LANDMARKS,
  minVisibility: 0.5,
  phases: [
    { name: 'extended', enter: (ctx) => elbowAngle(ctx) >= 150 },
    { name: 'curling', enter: (ctx) => elbowAngle(ctx) < 150 && elbowAngle(ctx) > TOP_ENTRY },
    { name: 'top', enter: (ctx) => elbowAngle(ctx) <= TOP_ENTRY },
    { name: 'lowering', enter: (ctx) =>
      ctx.prevPhase === 'top' && elbowAngle(ctx) > TOP_ENTRY && elbowAngle(ctx) < 150 },
  ],
  repCycle: ['extended', 'curling', 'top', 'lowering', 'extended'],
  rules: [
    {
      code: 'partial_range',
      severity: 'minor',
      evaluate: (ctx) =>
        ctx.prevPhase === 'top' &&
        elbowAngle(ctx) > IDEAL_TOP &&
        elbowAngle(ctx) <= TOP_ENTRY,
    },
    {
      code: 'elbow_drift',
      severity: 'moderate',
      evaluate: (ctx) => {
        const elbow = ctx.frame.landmarks[POSE_LANDMARK.LEFT_ELBOW];
        const shoulder = ctx.frame.landmarks[POSE_LANDMARK.LEFT_SHOULDER];
        return Boolean(elbow && shoulder && Math.abs(elbow.x - shoulder.x) > 0.08);
      },
    },
    {
      code: 'using_momentum',
      severity: 'minor',
      evaluate: (ctx) => {
        const hip = ctx.frame.landmarks[POSE_LANDMARK.LEFT_HIP];
        const shoulder = ctx.frame.landmarks[POSE_LANDMARK.LEFT_SHOULDER];
        return Boolean(hip && shoulder && Math.abs(hip.x - shoulder.x) > 0.12);
      },
    },
  ],
  cueCodes: ['partial_range', 'elbow_drift', 'using_momentum', 'out_of_frame', 'great_form'],
};
