import type { VisionExerciseKey } from './types';

const EXERCISE_NAME_TO_VISION_KEY: Record<string, VisionExerciseKey> = {
  Squat: 'squat',
  'Biceps Curl': 'biceps_curl',
  'Bicep Curl': 'biceps_curl',
  'Push-up': 'push_up',
  'Push Up': 'push_up',
  Deadlift: 'deadlift',
  Lunge: 'lunge',
  Plank: 'plank',
  'Jumping Jacks': 'jumping_jacks',
};

export function mapExerciseNameToVisionKey(
  name: string | null | undefined,
): VisionExerciseKey | null {
  if (!name) return null;
  return EXERCISE_NAME_TO_VISION_KEY[name] ?? null;
}
