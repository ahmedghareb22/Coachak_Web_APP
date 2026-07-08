'use client';

import type { Landmark } from '../engine/types';
import { POSE_LANDMARK } from '../engine/landmarks';

const CONNECTIONS: [number, number][] = [
  [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.RIGHT_SHOULDER],
  [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_ELBOW],
  [POSE_LANDMARK.LEFT_ELBOW, POSE_LANDMARK.LEFT_WRIST],
  [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_ELBOW],
  [POSE_LANDMARK.RIGHT_ELBOW, POSE_LANDMARK.RIGHT_WRIST],
  [POSE_LANDMARK.LEFT_SHOULDER, POSE_LANDMARK.LEFT_HIP],
  [POSE_LANDMARK.RIGHT_SHOULDER, POSE_LANDMARK.RIGHT_HIP],
  [POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.RIGHT_HIP],
  [POSE_LANDMARK.LEFT_HIP, POSE_LANDMARK.LEFT_KNEE],
  [POSE_LANDMARK.LEFT_KNEE, POSE_LANDMARK.LEFT_ANKLE],
  [POSE_LANDMARK.RIGHT_HIP, POSE_LANDMARK.RIGHT_KNEE],
  [POSE_LANDMARK.RIGHT_KNEE, POSE_LANDMARK.RIGHT_ANKLE],
];

type PoseOverlayProps = {
  landmarks: Landmark[] | null;
  confidence: number;
  minConfidence?: number;
  showDebugFps?: boolean;
  fps?: number;
};

export function PoseOverlay({
  landmarks,
  confidence,
  minConfidence = 0.5,
  showDebugFps = false,
  fps,
}: PoseOverlayProps) {
  if (!landmarks || confidence < minConfidence) return null;

  return (
    <svg
      className="h-full w-full max-h-[60vh]"
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      aria-hidden
    >
      {CONNECTIONS.map(([a, b]) => {
        const p1 = landmarks[a];
        const p2 = landmarks[b];
        if (!p1 || !p2) return null;
        return (
          <line
            key={`${a}-${b}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="rgba(37, 99, 235, 0.9)"
            strokeWidth="0.004"
          />
        );
      })}
      {landmarks.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r="0.008"
          fill="rgba(14, 165, 233, 0.95)"
        />
      ))}
      {showDebugFps && fps != null && (
        <text x="0.02" y="0.05" fill="white" fontSize="0.03">
          {Math.round(fps)} FPS
        </text>
      )}
    </svg>
  );
}
