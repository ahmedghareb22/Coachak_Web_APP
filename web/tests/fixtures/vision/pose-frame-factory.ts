import { POSE_LANDMARK } from '@/features/vision/engine/landmarks';
import type { Landmark, PoseFrame } from '@/features/vision/engine/types';

function landmark(
  x: number,
  y: number,
  visibility = 1,
): Landmark {
  return { x, y, z: 0, visibility };
}

export function createPoseFrame(
  overrides: Partial<Record<number, Partial<Landmark>>> = {},
  timestamp = 0,
): PoseFrame {
  const landmarks = Array.from({ length: 33 }, () => landmark(0.5, 0.5));
  for (const [index, value] of Object.entries(overrides)) {
    landmarks[Number(index)] = {
      ...landmarks[Number(index)]!,
      ...value,
    } as Landmark;
  }
  return { landmarks, timestamp };
}

export function createStandingSquatFrame(timestamp = 0): PoseFrame {
  return createPoseFrame(
    {
      [POSE_LANDMARK.LEFT_HIP]: landmark(0.45, 0.45),
      [POSE_LANDMARK.RIGHT_HIP]: landmark(0.55, 0.45),
      [POSE_LANDMARK.LEFT_KNEE]: landmark(0.45, 0.65),
      [POSE_LANDMARK.RIGHT_KNEE]: landmark(0.55, 0.65),
      [POSE_LANDMARK.LEFT_ANKLE]: landmark(0.45, 0.85),
      [POSE_LANDMARK.RIGHT_ANKLE]: landmark(0.55, 0.85),
    },
    timestamp,
  );
}

export function createSquatDescendingFrame(timestamp = 0): PoseFrame {
  return createPoseFrame(
    {
      [POSE_LANDMARK.LEFT_HIP]: landmark(0.40, 0.50),
      [POSE_LANDMARK.RIGHT_HIP]: landmark(0.60, 0.50),
      [POSE_LANDMARK.LEFT_KNEE]: landmark(0.48, 0.68),
      [POSE_LANDMARK.RIGHT_KNEE]: landmark(0.52, 0.68),
      [POSE_LANDMARK.LEFT_ANKLE]: landmark(0.44, 0.86),
      [POSE_LANDMARK.RIGHT_ANKLE]: landmark(0.56, 0.86),
    },
    timestamp,
  );
}

export function createSquatBottomFrame(timestamp = 0): PoseFrame {
  return createPoseFrame(
    {
      [POSE_LANDMARK.LEFT_HIP]: landmark(0.38, 0.65),
      [POSE_LANDMARK.RIGHT_HIP]: landmark(0.62, 0.65),
      [POSE_LANDMARK.LEFT_KNEE]: landmark(0.50, 0.72),
      [POSE_LANDMARK.RIGHT_KNEE]: landmark(0.50, 0.72),
      [POSE_LANDMARK.LEFT_ANKLE]: landmark(0.44, 0.90),
      [POSE_LANDMARK.RIGHT_ANKLE]: landmark(0.56, 0.90),
    },
    timestamp,
  );
}

/**
 * Builds a symmetric knee-angle frame using exact trigonometry: the knee sits
 * at a fixed point, the hip is directly above it, and the ankle is rotated by
 * `degrees` from the hip vector, producing exactly that knee angle on both legs.
 */
function createSymmetricKneeAngleFrame(degrees: number, timestamp: number): PoseFrame {
  const rad = (degrees * Math.PI) / 180;
  const kneeX = 0.5;
  const kneeY = 0.65;
  const scale = 0.2;
  const hipY = kneeY - scale;
  const ankleY = kneeY + -Math.cos(rad) * scale;
  // Mirror the ankle x-offset per leg so the knees stay aligned over the
  // ankles (avoids incidentally tripping the knees_inward form rule).
  const ankleOffsetX = Math.sin(rad) * scale;
  return createPoseFrame(
    {
      [POSE_LANDMARK.LEFT_HIP]: landmark(kneeX, hipY),
      [POSE_LANDMARK.RIGHT_HIP]: landmark(kneeX, hipY),
      [POSE_LANDMARK.LEFT_KNEE]: landmark(kneeX, kneeY),
      [POSE_LANDMARK.RIGHT_KNEE]: landmark(kneeX, kneeY),
      [POSE_LANDMARK.LEFT_ANKLE]: landmark(kneeX - ankleOffsetX, ankleY),
      [POSE_LANDMARK.RIGHT_ANKLE]: landmark(kneeX + ankleOffsetX, ankleY),
    },
    timestamp,
  );
}

/** A partial squat (~120°) that clears the relaxed "bottom" threshold (<=130°)
 * but not the stricter ideal depth (<=100°) used for the shallow_depth cue. */
export function createSquatShallowBottomFrame(timestamp = 0): PoseFrame {
  return createSymmetricKneeAngleFrame(120, timestamp);
}

/** A deep squat (~85°) that clears both the relaxed and ideal depth targets. */
export function createSquatDeepBottomFrame(timestamp = 0): PoseFrame {
  return createSymmetricKneeAngleFrame(85, timestamp);
}

export function createLowVisibilityFrame(timestamp = 0): PoseFrame {
  return createPoseFrame(
    {
      [POSE_LANDMARK.LEFT_HIP]: landmark(0.45, 0.45, 0.1),
    },
    timestamp,
  );
}
