# Contract: Vision Engine (client-side analyzer)

This is the internal contract for the framework-free analysis engine in `web/src/features/vision/engine`. It has **no network surface** — it transforms pose frames into rep counts, form scores, and prioritized cues. Defining it as a contract lets the engine be unit-tested against recorded landmark fixtures independent of React, the camera, and MediaPipe.

---

## Types

```ts
type LandmarkIndex = number; // 0..32 (MediaPipe Pose 33-point topology)

interface Landmark { x: number; y: number; z: number; visibility: number; }

interface PoseFrame {
  landmarks: Landmark[];      // length 33
  timestamp: number;          // ms
}

type TrackingMode = 'reps' | 'hold';
type Severity = 'minor' | 'moderate' | 'major';

interface FormRule {
  code: string;                         // stable cue code, e.g. 'shallow_depth'
  severity: Severity;
  evaluate: (ctx: FrameContext) => boolean;  // true => rule violated this frame
}

interface Phase {
  name: string;
  enter: (ctx: FrameContext) => boolean; // transition predicate into this phase
}

interface VisionExerciseConfig {
  key: 'squat'|'biceps_curl'|'push_up'|'deadlift'|'lunge'|'plank'|'jumping_jacks';
  mode: TrackingMode;
  requiredLandmarks: LandmarkIndex[];
  minVisibility: number;               // confidence gate (e.g. 0.5)
  phases: Phase[];
  repCycle: string[];                  // phase-name sequence that commits 1 rep
  rules: FormRule[];
  cueCodes: string[];
}

interface FrameContext {
  frame: PoseFrame;
  angle: (a: LandmarkIndex, b: LandmarkIndex, c: LandmarkIndex) => number; // deg at joint b
  distance: (a: LandmarkIndex, b: LandmarkIndex) => number;
  prevPhase: string;
}

interface FrameResult {
  phase: string;
  repCommitted: boolean;               // true on the frame a rep completes
  reps: number;                        // running total
  holdSeconds: number;                 // running hold time (mode='hold')
  confidence: number;                  // min visibility across requiredLandmarks
  lowConfidence: boolean;              // confidence < minVisibility
  cue: { code: string; severity: Severity } | null; // single prioritized cue
  scoreDelta: number;                  // points to subtract this frame (0 if none)
}
```

---

## Engine functions

### `angle(A, B, C): number`
Returns the angle in degrees at joint **B** formed by points A–B–C. Basis for all rule thresholds (`AI_FORM_ANALYSIS_SPEC.md`).

### `createAnalyzer(config): Analyzer`
Returns a stateful analyzer:

```ts
interface Analyzer {
  process(frame: PoseFrame): FrameResult;
  summary(): {
    reps: number;
    holdSeconds: number;
    score: number;                       // clamp(100 - Σ scoreDelta, 0, 100)
    topErrors: { code: string; severity: Severity; occurrences: number }[]; // max 5
    lowConfidence: boolean;
  };
  reset(): void;
}
```

### Behavioral guarantees (testable)

1. **Rep commit**: `repCommitted` is true exactly once per completed `repCycle`; incomplete cycles never increment `reps` (FR-010).
2. **Hold mode**: for `mode='hold'`, `reps` stays 0 and `holdSeconds` accumulates only while the hold posture + confidence hold.
3. **Confidence gate**: when `confidence < minVisibility`, `lowConfidence=true`, no rep is committed, hold does not accumulate, and `cue` may be the reserved `out_of_frame` code (FR-011).
4. **Single prioritized cue**: at most one `cue` per frame, chosen by severity ladder Danger/`major` → `moderate` → `minor` → positive; ties broken by rule order (FR-013).
5. **Scoring**: `scoreDelta` is 0/2/5/10 by severity; `summary().score` = `clamp(100 − Σ, 0, 100)` (R8).
6. **Determinism**: identical frame sequences always produce identical results (no wall-clock, no randomness) — enables fixture tests.

---

## Cue codes (→ localized `vision` namespace)

Each `errorCode` maps to an Arabic + English message key. Baseline set from `AI_FORM_ANALYSIS_SPEC.md` + R4:

| Exercise | Cue codes |
|----------|-----------|
| squat | `shallow_depth`, `knees_inward`, `rounded_back` |
| biceps_curl | `partial_range`, `elbow_drift`, `using_momentum` |
| push_up | `half_rep`, `bent_hips` |
| deadlift | `rounded_back`, `hips_rise_fast`, `insufficient_hinge` |
| lunge | `knee_too_forward`, `torso_lean` |
| plank | `hip_too_high`, `hip_too_low` |
| jumping_jacks | `partial_arm_raise`, `narrow_jump`, `asymmetric` |
| shared | `out_of_frame`, `low_confidence`, `great_form` (positive) |

Positive cues (e.g. `great_form`) may be emitted when no rule fires for a sustained window, matching the design system's Positive feedback tier.

---

## Voice guidance contract (`use-voice-guidance`)

```ts
interface VoiceGuidance {
  speak(cueCode: string, severity: Severity): void; // localized Arabic-first
  setMuted(muted: boolean): void;
  isSupported(): boolean;
}
```

Guarantees: rate-limited (min interval between utterances; same cue not repeated within a debounce window); higher-severity cue cancels a lower one in progress; when unsupported/muted, no speech but visual cue still renders (FR-015–FR-017, SC-005/SC-006).
