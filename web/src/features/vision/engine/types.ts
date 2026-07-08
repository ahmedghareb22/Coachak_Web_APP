export const SUPPORTED_VISION_EXERCISES = [
  'squat',
  'biceps_curl',
  'push_up',
  'deadlift',
  'lunge',
  'plank',
  'jumping_jacks',
] as const;

export type VisionExerciseKey = (typeof SUPPORTED_VISION_EXERCISES)[number];

export const FUTURE_VISION_EXERCISES = [
  'bench_press',
  'shoulder_press',
  'pull_ups',
  'burpees',
  'mountain_climbers',
] as const;

export type FutureVisionExerciseKey = (typeof FUTURE_VISION_EXERCISES)[number];

export type TrackingMode = 'reps' | 'hold';
export type Severity = 'minor' | 'moderate' | 'major';

export type Landmark = {
  x: number;
  y: number;
  z: number;
  visibility: number;
};

export type PoseFrame = {
  landmarks: Landmark[];
  timestamp: number;
};

export type FrameContext = {
  frame: PoseFrame;
  angle: (a: number, b: number, c: number) => number;
  distance: (a: number, b: number) => number;
  prevPhase: string;
};

export type FormRule = {
  code: string;
  severity: Severity;
  evaluate: (ctx: FrameContext) => boolean;
};

export type Phase = {
  name: string;
  enter: (ctx: FrameContext) => boolean;
};

export type VisionExerciseConfig = {
  key: VisionExerciseKey;
  mode: TrackingMode;
  requiredLandmarks: number[];
  minVisibility: number;
  phases: Phase[];
  repCycle: string[];
  holdPhase?: string;
  rules: FormRule[];
  cueCodes: string[];
};

export type FrameResult = {
  phase: string;
  repCommitted: boolean;
  reps: number;
  holdSeconds: number;
  confidence: number;
  lowConfidence: boolean;
  cue: { code: string; severity: Severity } | null;
  scoreDelta: number;
};

export type AnalyzerSummary = {
  reps: number;
  holdSeconds: number;
  score: number;
  topErrors: { code: string; severity: Severity; occurrences: number }[];
  lowConfidence: boolean;
};

export type Analyzer = {
  process: (frame: PoseFrame) => FrameResult;
  summary: () => AnalyzerSummary;
  reset: () => void;
};

export type VisionSessionStatus =
  | 'idle'
  | 'requesting'
  | 'denied'
  | 'unavailable'
  | 'ready'
  | 'active'
  | 'paused'
  | 'ended';

export const VISION_EXERCISE_LABELS: Record<
  VisionExerciseKey,
  { en: string; ar: string; mode: TrackingMode }
> = {
  squat: { en: 'Squat', ar: 'قرفصاء', mode: 'reps' },
  biceps_curl: { en: 'Biceps Curl', ar: 'ثني ذراع', mode: 'reps' },
  push_up: { en: 'Push-up', ar: 'تمرين ضغط', mode: 'reps' },
  deadlift: { en: 'Deadlift', ar: 'رفعة ميتة', mode: 'reps' },
  lunge: { en: 'Lunge', ar: 'اندفاع', mode: 'reps' },
  plank: { en: 'Plank', ar: 'بلانك', mode: 'hold' },
  jumping_jacks: { en: 'Jumping Jacks', ar: 'قفزات جانبية', mode: 'reps' },
};

export function isSupportedVisionExercise(
  value: string,
): value is VisionExerciseKey {
  return (SUPPORTED_VISION_EXERCISES as readonly string[]).includes(value);
}
