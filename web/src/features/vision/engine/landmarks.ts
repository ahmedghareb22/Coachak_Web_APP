import type { Landmark, PoseFrame } from './types';

/** MediaPipe Pose Landmarker 33-point topology */
export const POSE_LANDMARK = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const;

export const DEFAULT_MIN_VISIBILITY = 0.5;

export function getLandmark(
  frame: PoseFrame,
  index: number,
): Landmark | undefined {
  return frame.landmarks[index];
}

export function minVisibility(
  frame: PoseFrame,
  requiredIndices: number[],
): number {
  if (requiredIndices.length === 0) return 1;
  let min = 1;
  for (const index of requiredIndices) {
    const landmark = frame.landmarks[index];
    if (!landmark) return 0;
    min = Math.min(min, landmark.visibility ?? 0);
  }
  return min;
}

export function isConfident(
  frame: PoseFrame,
  requiredIndices: number[],
  threshold = DEFAULT_MIN_VISIBILITY,
): boolean {
  return minVisibility(frame, requiredIndices) >= threshold;
}
