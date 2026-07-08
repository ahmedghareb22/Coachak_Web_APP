import { averageAngle } from '../angles';
import { POSE_LANDMARK } from '../landmarks';
import type { FrameContext, VisionExerciseConfig } from '../types';

const CORE = [
  POSE_LANDMARK.LEFT_SHOULDER,
  POSE_LANDMARK.RIGHT_SHOULDER,
  POSE_LANDMARK.LEFT_HIP,
  POSE_LANDMARK.RIGHT_HIP,
  POSE_LANDMARK.LEFT_ANKLE,
  POSE_LANDMARK.RIGHT_ANKLE,
];

function alignment(ctx: FrameContext) {
  return averageAngle(
    ctx.frame,
    [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_ANKLE],
    [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_ANKLE],
  );
}

// The hold timer keeps running across a wider alignment band so minor sag or
// pike doesn't stop crediting time; the tighter IDEAL bounds still raise
// "lower/raise hips" cues so the mistake is reported without pausing the clock.
const HOLD_MIN = 150;
const HOLD_MAX = 195;
const IDEAL_MIN = 165;
const IDEAL_MAX = 180;

export const plankConfig: VisionExerciseConfig = {
  key: 'plank',
  mode: 'hold',
  requiredLandmarks: CORE,
  minVisibility: 0.5,
  holdPhase: 'hold',
  phases: [
    { name: 'hold', enter: (ctx) => alignment(ctx) >= HOLD_MIN && alignment(ctx) <= HOLD_MAX },
    { name: 'misaligned', enter: (ctx) => alignment(ctx) < HOLD_MIN || alignment(ctx) > HOLD_MAX },
  ],
  repCycle: [],
  rules: [
    {
      code: 'hip_too_high',
      severity: 'minor',
      evaluate: (ctx) => alignment(ctx) > IDEAL_MAX,
    },
    {
      code: 'hip_too_low',
      severity: 'minor',
      evaluate: (ctx) => alignment(ctx) < IDEAL_MIN,
    },
  ],
  cueCodes: ['hip_too_high', 'hip_too_low', 'out_of_frame', 'great_form'],
};
