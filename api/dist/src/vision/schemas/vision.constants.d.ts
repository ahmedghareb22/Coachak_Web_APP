export declare const SUPPORTED_EXERCISE_KEYS: readonly ["squat", "biceps_curl", "push_up", "deadlift", "lunge", "plank", "jumping_jacks"];
export declare const TRACKING_MODES: readonly ["reps", "hold"];
export declare const SEVERITIES: readonly ["minor", "moderate", "major"];
export declare const MAX_TOP_ERRORS = 5;
export type SupportedExerciseKey = (typeof SUPPORTED_EXERCISE_KEYS)[number];
export type TrackingMode = (typeof TRACKING_MODES)[number];
export type VisionSeverity = (typeof SEVERITIES)[number];
export declare const EXERCISE_KEY_TO_CATALOG_NAME: Record<SupportedExerciseKey, string>;
export declare const SEVERITY_RANK: Record<VisionSeverity, number>;
