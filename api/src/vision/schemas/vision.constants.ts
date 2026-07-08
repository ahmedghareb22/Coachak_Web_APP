export const SUPPORTED_EXERCISE_KEYS = [
  'squat',
  'biceps_curl',
  'push_up',
  'deadlift',
  'lunge',
  'plank',
  'jumping_jacks',
] as const;

export const TRACKING_MODES = ['reps', 'hold'] as const;

export const SEVERITIES = ['minor', 'moderate', 'major'] as const;

export const MAX_TOP_ERRORS = 5;

export type SupportedExerciseKey = (typeof SUPPORTED_EXERCISE_KEYS)[number];
export type TrackingMode = (typeof TRACKING_MODES)[number];
export type VisionSeverity = (typeof SEVERITIES)[number];

export const EXERCISE_KEY_TO_CATALOG_NAME: Record<
  SupportedExerciseKey,
  string
> = {
  squat: 'Squat',
  biceps_curl: 'Biceps Curl',
  push_up: 'Push-up',
  deadlift: 'Deadlift',
  lunge: 'Lunge',
  plank: 'Plank',
  jumping_jacks: 'Jumping Jacks',
};

export const SEVERITY_RANK: Record<VisionSeverity, number> = {
  minor: 1,
  moderate: 2,
  major: 3,
};
