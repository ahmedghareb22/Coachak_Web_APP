import type { Severity, TrackingMode, VisionExerciseKey } from '../engine/types';

export type VisionTopError = {
  code: string;
  severity: Severity;
  occurrences: number;
};

export type VisionSessionSummary = {
  id: string;
  exerciseKey: VisionExerciseKey;
  exerciseId: string | null;
  trackingMode: TrackingMode;
  repCount: number | null;
  holdSeconds: number | null;
  score: number | null;
  durationSeconds: number;
  aborted: boolean;
  lowConfidence: boolean;
  topErrors: VisionTopError[];
  createdAt: string;
};

export type SaveVisionSessionInput = {
  exerciseKey: VisionExerciseKey;
  trackingMode: TrackingMode;
  repCount: number | null;
  holdSeconds: number | null;
  score: number;
  durationSeconds: number;
  aborted?: boolean;
  lowConfidence?: boolean;
  topErrors?: VisionTopError[];
};

export type VisionSessionsList = {
  items: Omit<VisionSessionSummary, 'topErrors' | 'exerciseId'>[];
  page: number;
  pageSize: number;
  total: number;
};
