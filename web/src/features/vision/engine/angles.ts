import type { PoseFrame } from './types';
import { getLandmark } from './landmarks';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function distance2d(
  frame: PoseFrame,
  a: number,
  b: number,
): number {
  const p1 = getLandmark(frame, a);
  const p2 = getLandmark(frame, b);
  if (!p1 || !p2) return 0;
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.hypot(dx, dy);
}

/** Angle in degrees at joint B formed by points A–B–C */
export function angleAtJoint(
  frame: PoseFrame,
  a: number,
  b: number,
  c: number,
): number {
  const pA = getLandmark(frame, a);
  const pB = getLandmark(frame, b);
  const pC = getLandmark(frame, c);
  if (!pA || !pB || !pC) return 180;

  const ab = { x: pA.x - pB.x, y: pA.y - pB.y };
  const cb = { x: pC.x - pB.x, y: pC.y - pB.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAb = Math.hypot(ab.x, ab.y);
  const magCb = Math.hypot(cb.x, cb.y);
  if (magAb === 0 || magCb === 0) return 180;

  const cos = clamp(dot / (magAb * magCb), -1, 1);
  return (Math.acos(cos) * 180) / Math.PI;
}

export function averageAngle(
  frame: PoseFrame,
  left: [number, number, number],
  right: [number, number, number],
): number {
  return (angleAtJoint(frame, ...left) + angleAtJoint(frame, ...right)) / 2;
}
