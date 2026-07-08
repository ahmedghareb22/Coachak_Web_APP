import type { VisionExerciseConfig, VisionExerciseKey } from '../types';
import { bicepsCurlConfig } from './biceps-curl';
import { deadliftConfig } from './deadlift';
import { jumpingJacksConfig } from './jumping-jacks';
import { lungeConfig } from './lunge';
import { plankConfig } from './plank';
import { pushUpConfig } from './push-up';
import { squatConfig } from './squat';

export const VISION_EXERCISE_CONFIGS: Record<VisionExerciseKey, VisionExerciseConfig> = {
  squat: squatConfig,
  biceps_curl: bicepsCurlConfig,
  push_up: pushUpConfig,
  deadlift: deadliftConfig,
  lunge: lungeConfig,
  plank: plankConfig,
  jumping_jacks: jumpingJacksConfig,
};

export function getVisionExerciseConfig(key: string): VisionExerciseConfig | null {
  if (!(key in VISION_EXERCISE_CONFIGS)) return null;
  return VISION_EXERCISE_CONFIGS[key as VisionExerciseKey];
}

export {
  squatConfig,
  bicepsCurlConfig,
  pushUpConfig,
  deadliftConfig,
  lungeConfig,
  plankConfig,
  jumpingJacksConfig,
};
