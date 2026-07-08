# Phase 0 Research: Vision AI

This document resolves the open technical questions for Milestone 6 and records the decisions, rationale, and alternatives. Source references: `AI_FORM_ANALYSIS_SPEC.md`, `COACHAK_DESIGN_SYSTEM.md` (§21 Camera Experience, Camera Components), and `.specify/memory/constitution.md`.

---

## R1. Pose detection engine

**Decision**: Use MediaPipe **Pose Landmarker** from `@mediapipe/tasks-vision` (Tasks Vision API) running in the browser, WASM runtime with SIMD + GPU delegate, in `VIDEO` running mode. It emits 33 normalized landmarks per frame with per-landmark visibility/presence.

**Rationale**: The constitution names MediaPipe as the approved browser pose library. Pose Landmarker is the current, maintained Tasks Vision API (successor to the legacy `@mediapipe/pose` Solution), supports GPU acceleration and worker usage, and returns the 33-landmark topology `AI_FORM_ANALYSIS_SPEC.md` assumes (shoulder/elbow/wrist, hip/knee/ankle, heel/foot index).

**Alternatives considered**:
- Legacy `@mediapipe/pose` Solution — deprecated in favor of Tasks Vision; harder to run in a worker.
- TensorFlow.js MoveNet/BlazePose — viable but adds a second ML stack; MediaPipe is already the approved standard and matches the landmark map in the form spec.
- Server-side inference — rejected: violates the privacy constraint (would require uploading frames) and the latency/30 FPS budget.

---

## R2. Frame loop and the 30 FPS budget

**Decision**: Capture frames from a `<video>` element fed by `getUserMedia`, run MediaPipe inference in a **dedicated Web Worker** (via `OffscreenCanvas`/`ImageBitmap` transfer), and drive the loop with `requestVideoFrameCallback` (fallback `requestAnimationFrame`). Cap processing resolution (e.g. longer edge ≈ 480–640px) and skip a frame if the previous inference is still in flight (no queue build-up). The main thread only receives landmark arrays + draws the overlay.

**Rationale**: Keeping inference off the main thread protects UI responsiveness and the constitution's ≥30 FPS camera budget. Downscaling input and dropping frames under load trades marginal accuracy for a stable frame rate, which matters more for coaching feel ("the camera should feel like a real coach").

**Alternatives considered**:
- Main-thread inference — simplest, but janks the overlay and voice on mid-range mobile.
- Fixed `setInterval` loop — ignores actual frame cadence and causes drift; `requestVideoFrameCallback` aligns to real frames.

---

## R3. Angle Engine, State Machine, Rep Counter (client, pure)

**Decision**: Implement a framework-free engine:
- `angle(A,B,C)` = angle at joint B from three 2D/3D landmark points (law-of-cosines / `atan2`), per `AI_FORM_ANALYSIS_SPEC.md`.
- A generic **state machine**: each exercise declares ordered phases and the angle/metric thresholds that trigger transitions.
- A **rep counter**: one rep is committed when a full phase cycle completes (e.g. Standing → Descending → Bottom → Ascending → Standing). Plank uses a **hold timer** instead of rep counting.
- Landmark **confidence gating**: if required landmarks fall below a visibility threshold, the engine emits a `LOW_CONFIDENCE`/`OUT_OF_FRAME` state and pauses counting.

**Rationale**: Pure functions over landmark inputs are deterministic and unit-testable with recorded fixtures (no camera needed in CI). This isolates the risky logic from React and the worker.

**Alternatives considered**:
- Per-exercise ad-hoc counting inside components — untestable and duplicative; rejected.
- ML-based rep classification — out of scope for v1 (the form spec's Phase 1 is explicitly "MediaPipe + Rules").

---

## R4. Per-exercise rule definitions

**Decision**: Ship the five exercises fully specified in `AI_FORM_ANALYSIS_SPEC.md` as-is, and define the two additional launch exercises (biceps curl, deadlift) here.

Documented in the source spec (used verbatim):

| Exercise | Mode | Key angles / metrics | Example error → cue |
|----------|------|----------------------|---------------------|
| Squat | reps | knee, hip, back angle; good knee 80–100° | knee > 120° → "Go lower"; knees inward → "Keep knees out"; rounded back → "Straighten your back" |
| Push-up | reps | elbow, shoulder, body alignment; bottom elbow ≤ 90° | half rep → "Go lower"; bent hips → "Keep body straight" |
| Plank | hold | shoulder–hip–ankle alignment | hip too high → "Lower your hips"; hip too low → "Raise your hips" |
| Lunge | reps | front knee, back knee, torso angle | front knee too forward → "Keep knee above foot"; torso lean → "Keep chest up" |
| Jumping jacks | reps | hand distance, foot distance, shoulder angle, hip width; closed→open→closed = 1 rep | hands below head → "Raise your arms higher"; narrow → "Jump wider"; asymmetric → "Keep both sides balanced" |

Newly defined for this milestone (extends the spec):

| Exercise | Mode | States | Good form | Errors → cue |
|----------|------|--------|-----------|--------------|
| **Biceps curl** | reps | Extended → Curling → Top → Lowering → Extended | top elbow ≤ ~45°, extended elbow ≥ ~150°, upper arm/elbow stays fixed at side | partial range (elbow doesn't reach top/bottom) → "Full range of motion"; elbow drifts forward / swinging → "Keep your elbow steady"; using momentum (torso sway) → "Don't swing" |
| **Deadlift** | reps | Standing → Descending (hinge) → Bottom → Ascending → Standing (lockout) | hip hinge with neutral back; hips and shoulders rise together; lockout standing tall | rounded back (back angle threshold) → "Keep your back straight"; hips rise too fast (shoulders lag) → "Hips and chest rise together"; insufficient depth/hinge → "Hinge at your hips" |

Rep counting for both follows the same full-cycle rule. Thresholds are tuning constants centralized per-exercise config so they can be adjusted without touching engine code.

**Rationale**: Keeps the seven launch exercises consistent and testable; biceps curl and deadlift reuse the same angle/state/rule machinery.

**Alternatives considered**: Deferring biceps curl + deadlift to "future" — rejected because the spec's launch catalog (FR-006) explicitly includes them.

---

## R5. Arabic voice guidance

**Decision**: Use the Web Speech API `SpeechSynthesis` with an Arabic (`ar`) voice selected from `getVoices()` (fallback to the default voice if none), speaking localized cue strings. A single mute/unmute control toggles speech; visual cues always render regardless. Cues are **rate-limited** (debounced, min interval between spoken cues, and "don't repeat the same cue within N seconds") via the feedback layer, and `cancel()` is called before a higher-priority cue.

**Rationale**: `SpeechSynthesis` is built into browsers (no dependency, no network), supports Arabic on major platforms, and meets the < 1s start budget (SC-005). Rate limiting satisfies FR-017 and the "don't overwhelm" requirement.

**Alternatives considered**:
- Pre-recorded Arabic audio clips — highest quality and fully deterministic, but a large asset set for all cues × exercises; deferred as a possible enhancement.
- Cloud TTS — rejected: adds latency, cost, network dependency, and a per-frame/cue round trip.

**Assumption / edge case**: When no Arabic voice or `SpeechSynthesis` is available, the session continues with visual-only guidance and surfaces a quiet notice (FR edge case: voice unavailable).

---

## R6. Camera permission & lifecycle

**Decision**: Request the camera via `getUserMedia({ video: { facingMode: 'user' } })` only after the user starts a session. Model explicit UI states: `idle` → `requesting` → `granted`/`denied`/`unavailable` → `ready` (body in frame) → `active` → `paused`/`ended`. Handle mid-session interruptions (tab hidden via `visibilitychange`, track `ended`, device unplugged) by pausing counting and showing a resume/return-to-frame prompt. Provide a camera switch (front/back) per design system.

**Rationale**: Directly maps to spec User Story 1 and the acceptance scenarios (permission prompt, repositioning guidance, denied fallback). Requesting on start (not on page load) is better UX and privacy.

---

## R7. Persistence scope (what is saved)

**Decision**: Persist only a **summary** per session: exercise, tracking mode, rep count or hold seconds, form score (0–100), top error codes (with severity), duration, and an `aborted`/`lowConfidence` flag. Reuse and extend `FormAnalysisSession` + `FormAnalysisError`. All rows are user-scoped; nothing is shared across accounts. **No raw video, image frames, or per-frame landmarks are stored** (privacy, per form spec Phase 3 note and FR-024).

**Rationale**: Satisfies summary/history requirements (FR-020–FR-023) and Dashboard/analytics future consumption while honoring the privacy constraint and keeping payloads tiny.

**Alternatives considered**: Storing landmark time-series for later ML training — explicitly deferred to the form spec's Phase 3 (with consent) and out of scope here.

---

## R8. Form score model

**Decision**: Adopt the form spec's scoring: start 100; minor error −2, moderate −5, major −10; clamp 0–100. Severity is assigned per error code in each exercise config. Score is computed client-side over the session and included in the saved summary.

**Rationale**: Matches `AI_FORM_ANALYSIS_SPEC.md` exactly; gives a simple, explainable metric for the summary and future trends.

---

## R9. Mapping vision exercises to the catalog

**Decision**: Maintain a client registry keyed by a stable `visionExerciseKey` (`squat`, `biceps_curl`, `push_up`, `deadlift`, `lunge`, `plank`, `jumping_jacks`). When persisting, resolve to the catalog `Exercise` by matching name where a corresponding catalog row exists (nullable link); the summary always stores the `visionExerciseKey` string so history is meaningful even without a catalog match. The seed ensures the seven exercises exist in the catalog.

**Rationale**: Lets the Exercise Library surface a "Train with Vision AI" entry (FR-006/FR-007) and keeps history readable, without hard-coupling to catalog UUIDs.

---

## R10. Supported vs. future exercises (scope guard)

**Decision**: The picker lists only the seven supported exercises as startable. Future exercises (bench press, shoulder press, pull-ups, burpees, mountain climbers) are either hidden or shown as non-startable "coming later"; attempting to start an unsupported exercise never launches tracking (FR-007, SC-009).

**Rationale**: Prevents users from expecting tracking that does not exist and bounds launch scope safely.

---

## Resolved unknowns summary

| Unknown (from Technical Context) | Resolution |
|----------------------------------|------------|
| Pose library & runtime | MediaPipe Pose Landmarker (`@mediapipe/tasks-vision`), WASM+GPU, VIDEO mode (R1) |
| Meeting 30 FPS | Web Worker inference + downscaled frames + frame-drop under load (R2) |
| Rep/hold logic location | Pure `features/vision/engine`, fixture-tested (R3) |
| Biceps curl & deadlift rules (absent from source spec) | Defined in R4 |
| Arabic voice mechanism | Web Speech `SpeechSynthesis`, Arabic voice, muteable, rate-limited (R5) |
| Camera permission/lifecycle states | Explicit state model incl. interruptions (R6) |
| What gets stored | Summary only; extend `FormAnalysisSession`/`FormAnalysisError`; no raw video (R7) |
| Scoring | 100 − weighted errors, clamped 0–100 (R8) |
| Catalog linkage | `visionExerciseKey` registry + nullable catalog match (R9) |
| Future-exercise handling | Non-startable "coming later" (R10) |

All NEEDS CLARIFICATION items from the plan's Technical Context are resolved. Ready for Phase 1.
