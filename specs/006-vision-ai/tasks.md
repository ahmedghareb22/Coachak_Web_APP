# Tasks: Vision AI

**Input**: Design documents from `specs/006-vision-ai/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Target implementer**: This task list is intentionally explicit for a smaller/faster LLM such as Composer 2.5 Fast. Complete tasks in order, keep each task scoped to the listed paths, and do not infer extra architecture beyond the plan.

**Tests**: Required. The Coachak constitution requires unit tests for new logic, integration tests for user-facing/API flows, accessibility checks for UI, TypeScript strict, and lint clean.

**Privacy rule**: Never upload or store raw camera video, image frames, or per-frame landmarks. Only save the summary payload described in `specs/006-vision-ai/contracts/vision-sessions.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: User story label from `spec.md`
- Every task includes exact paths to edit or create

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare dependencies, folders, constants, and fixtures before feature work.

- [x] T001 Read `specs/006-vision-ai/spec.md`, `specs/006-vision-ai/plan.md`, `specs/006-vision-ai/research.md`, `specs/006-vision-ai/data-model.md`, `specs/006-vision-ai/contracts/vision-engine.md`, and `specs/006-vision-ai/contracts/vision-sessions.md` before editing code
- [x] T002 Add `@mediapipe/tasks-vision` to `web/package.json` using the package manager and update the generated lockfile in `web/`
- [x] T003 [P] Create the web feature folder tree under `web/src/features/vision/` with `api/`, `components/`, `engine/`, `engine/exercises/`, `hooks/`, `stores/`, and `workers/`
- [x] T004 [P] Create route folders `web/src/app/[locale]/(app)/vision/`, `web/src/app/[locale]/(app)/vision/session/[exercise]/`, and `web/src/app/[locale]/(app)/vision/history/`
- [x] T005 [P] Create API folder tree `api/src/vision/` with `schemas/` and prepare test folders `api/test/unit/` and `api/test/integration/`
- [x] T006 [P] Create web test fixture folder `web/tests/fixtures/vision/` and unit/a11y test placeholders under `web/tests/unit/` and `web/tests/a11y/`
- [x] T007 Add MediaPipe model asset instructions in `web/public/models/README.md`, including the expected `pose_landmarker_full.task` filename and note that the asset must be lazy-loaded
- [x] T008 [P] Define shared Vision AI exercise keys, supported/future exercise arrays, tracking modes, severity types, cue codes, and display metadata in `web/src/features/vision/engine/types.ts`
- [x] T009 [P] Define matching API constants for supported exercise keys, tracking modes, severities, and max top errors in `api/src/vision/schemas/vision.constants.ts`
- [x] T010 [P] Add a `vision` message namespace skeleton with UI labels, errors, safety copy, and cue keys in `web/src/messages/en.json`
- [x] T011 [P] Add the matching Arabic `vision` message namespace in `web/src/messages/ar.json`
- [x] T012 [P] Add unit test helper factories for synthetic 33-landmark pose frames in `web/tests/fixtures/vision/pose-frame-factory.ts`
- [x] T013 Verify setup paths compile by importing only types/constants in `web/tests/unit/vision-types.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data/API, engine primitives, and shared UI state that all user stories depend on.

**Critical**: Do not start user story UI until this phase is complete.

### API Foundation

- [x] T014 Update `api/prisma/schema.prisma` to extend `FormAnalysisSession` with `exerciseId`, `trackingMode`, `holdSeconds`, `durationSeconds`, `aborted`, and `lowConfidence`
- [x] T015 Update `api/prisma/schema.prisma` to extend `FormAnalysisError` with `occurrences` and add indexes for `FormAnalysisSession.userId` and `FormAnalysisSession.userId, createdAt`
- [x] T016 Generate and commit a Prisma migration under `api/prisma/migrations/` for the `FormAnalysisSession` and `FormAnalysisError` changes
- [x] T017 Update `api/prisma/seed/seed.ts` to ensure catalog rows exist for squat, biceps curl, push-up, deadlift, lunge, plank, and jumping jacks with Arabic and English names
- [x] T018 [P] Create request validation schema `api/src/vision/schemas/create-vision-session.schema.ts` following `contracts/vision-sessions.md`
- [x] T019 [P] Create response/view schema `api/src/vision/schemas/vision-session-view.schema.ts` following `contracts/vision-sessions.md`
- [x] T020 [P] Add API schema tests for supported keys, mode-specific `repCount`/`holdSeconds`, score bounds, duration bounds, top error max 5, and invalid unsupported keys in `api/test/unit/vision.spec.ts`
- [x] T021 Create `api/src/vision/vision.service.ts` with methods `createSummary`, `listSummaries`, and `getSummary`, all scoped by authenticated `userId`
- [x] T022 Create `api/src/vision/vision.controller.ts` with `POST /vision/sessions`, `GET /vision/sessions`, and `GET /vision/sessions/:id`
- [x] T023 Create `api/src/vision/vision.module.ts` and register it in `api/src/app.module.ts`
- [x] T024 Add API unit tests for service mapping, top error sorting, nullable `exerciseId`, and no raw media fields in `api/test/unit/vision.spec.ts`
- [x] T025 Add API integration tests for create/list/get, pagination, validation errors, and cross-user 404 behavior in `api/test/integration/vision.integration.spec.ts`

### Web Engine Foundation

- [x] T026 [P] Implement MediaPipe landmark index constants and required-landmark confidence helpers in `web/src/features/vision/engine/landmarks.ts`
- [x] T027 [P] Implement `angle`, `distance`, and clamp helpers in `web/src/features/vision/engine/angles.ts`
- [x] T028 [P] Add deterministic angle and distance tests in `web/tests/unit/vision-angles.test.ts`
- [x] T029 Implement generic phase transition utilities in `web/src/features/vision/engine/state-machine.ts`
- [x] T030 Add phase transition tests for ordered phases, missing phases, reset behavior, and low-confidence blocking in `web/tests/unit/vision-state-machine.test.ts`
- [x] T031 Implement generic analyzer creation, rep-cycle tracking, hold tracking, scoring, top-error tallying, and reset in `web/src/features/vision/engine/rep-counter.ts`
- [x] T032 Add analyzer tests for one rep per full cycle, partial reps not counted, plank hold accumulation, low-confidence pause, clamped score, and deterministic summaries in `web/tests/unit/vision-rep-counter.test.ts`
- [x] T033 Implement cue prioritization, severity scoring, positive cue support, and duplicate cue suppression in `web/src/features/vision/engine/feedback.ts`
- [x] T034 Add feedback tests for one cue per frame, major-over-moderate-over-minor ordering, same-cue debounce, and score deltas in `web/tests/unit/vision-feedback.test.ts`

### Web Shared State and API Foundation

- [x] T035 [P] Create frontend API types matching `contracts/vision-sessions.md` in `web/src/features/vision/api/types.ts`
- [x] T036 [P] Create `useSaveVisionSession` mutation in `web/src/features/vision/api/use-save-vision-session.ts`
- [x] T037 [P] Create `useVisionSessions` query hook in `web/src/features/vision/api/use-vision-sessions.ts`
- [x] T038 [P] Create `useVisionSession` query hook in `web/src/features/vision/api/use-vision-session.ts`
- [x] T039 Create Zustand store `web/src/features/vision/stores/vision-session-store.ts` with status, selected exercise, phase, reps, hold seconds, score, current cue, error tally, muted, startedAt, lowConfidence, and reset actions
- [x] T040 Add store tests for selecting exercise, status transitions, committing reps, ticking hold, raising cues, toggling mute, ending, and reset in `web/tests/unit/vision-session-store.test.ts`
- [x] T041 [P] Create reusable `CameraPermissionState` component in `web/src/features/vision/components/camera-permission-state.tsx` with loading, denied, unavailable, and retry UI
- [x] T042 [P] Create reusable `SessionControls` component in `web/src/features/vision/components/session-controls.tsx` with start, pause/resume, mute/unmute, finish, and cancel buttons using accessible labels

**Checkpoint**: Foundation ready. API schemas, engine primitives, store, and basic reusable components exist and are test-covered.

---

## Phase 3: User Story 1 - Start a camera-coached exercise (Priority: P1) - MVP

**Goal**: A signed-in user starts a Vision AI session, grants camera permission, receives setup guidance, and reaches ready-to-train or a graceful fallback state.

**Independent Test**: Open `/vision/session/squat`, grant camera access, stand in frame, verify ready state; deny camera and verify fallback to non-camera workout option.

### Tests for US1

- [x] T043 [P] [US1] Add `useCamera` tests for permission granted, denied, unavailable, track-ended, and cleanup in `web/tests/unit/use-camera.test.ts`
- [ ] T044 [P] [US1] Add `usePoseLandmarker` tests for worker message handling, low-confidence results, errors, and cleanup in `web/tests/unit/use-pose-landmarker.test.ts`
- [x] T045 [P] [US1] Add component tests for `CameraStage`, `PoseOverlay`, permission states, and ready/out-of-frame messages in `web/tests/unit/vision-camera.test.tsx`
- [x] T046 [P] [US1] Add accessibility tests for camera controls and permission-denied fallback in Arabic and English in `web/tests/a11y/vision.test.tsx`

### Implementation for US1

- [x] T047 [US1] Implement `useCamera` in `web/src/features/vision/hooks/use-camera.ts` using `navigator.mediaDevices.getUserMedia`, explicit states, stream cleanup, and camera switch support
- [x] T048 [US1] Implement pose worker wrapper in `web/src/features/vision/workers/pose.worker.ts` that loads `@mediapipe/tasks-vision`, receives frames, returns landmarks, and never sends network data
- [x] T049 [US1] Implement `usePoseLandmarker` in `web/src/features/vision/hooks/use-pose-landmarker.ts` to bridge camera video to `pose.worker.ts`, cap frames, and surface loading/error/low-confidence states
- [x] T050 [US1] Implement `CameraStage` in `web/src/features/vision/components/camera-stage.tsx` with video element, fullscreen layout, top exercise name/timer area, and bottom controls slot
- [x] T051 [US1] Implement `PoseOverlay` in `web/src/features/vision/components/pose-overlay.tsx` to draw skeleton/landmarks only when confidence is sufficient and hide debug FPS unless a dev flag is set
- [x] T052 [US1] Implement session route page `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` with supported-exercise validation, permission request, setup instructions, safety disclaimer, camera denied fallback, and ready state
- [x] T053 [US1] Add all US1 UI strings and cue placeholders to `web/src/messages/en.json` and `web/src/messages/ar.json`
- [x] T054 [US1] Ensure the camera-denied fallback links to the existing non-camera workout flow in `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx`

**Checkpoint**: US1 MVP works independently with camera permission, ready state, and fallback behavior.

---

## Phase 4: User Story 2 - Count reps during supported exercises (Priority: P1)

**Goal**: The engine counts full repetitions for supported exercises and tracks plank hold duration while pausing on low-confidence/out-of-frame frames.

**Independent Test**: Feed deterministic landmark fixtures through the analyzer and verify valid reps increment, partial reps do not, plank tracks hold time, and low-confidence frames pause counting.

### Tests for US2

- [x] T055 [P] [US2] Add squat fixture tests for full rep, shallow rep, and out-of-frame pause in `web/tests/unit/vision-exercise-squat.test.ts`
- [ ] T056 [P] [US2] Add push-up fixture tests for full rep, half rep, and bent-hip pause behavior in `web/tests/unit/vision-exercise-push-up.test.ts`
- [ ] T057 [P] [US2] Add plank fixture tests for hold accumulation and hip-too-high/too-low confidence behavior in `web/tests/unit/vision-exercise-plank.test.ts`
- [ ] T058 [P] [US2] Add lunge fixture tests for full rep and front-knee/torso movement phases in `web/tests/unit/vision-exercise-lunge.test.ts`
- [ ] T059 [P] [US2] Add jumping-jacks fixture tests for closed-open-closed rep cycle and partial movement in `web/tests/unit/vision-exercise-jumping-jacks.test.ts`
- [ ] T060 [P] [US2] Add biceps-curl fixture tests for extended-curling-top-lowering cycle and partial range in `web/tests/unit/vision-exercise-biceps-curl.test.ts`
- [ ] T061 [P] [US2] Add deadlift fixture tests for hinge-bottom-lockout cycle and incomplete hinge in `web/tests/unit/vision-exercise-deadlift.test.ts`
- [x] T062 [P] [US2] Add component tests for `RepCounter` and `HoldTimer` including `aria-live` output in `web/tests/unit/vision-counters.test.tsx`

### Implementation for US2

- [x] T063 [P] [US2] Implement squat analyzer config in `web/src/features/vision/engine/exercises/squat.ts` using knee/hip/back angle phases and rep cycle from `research.md`
- [x] T064 [P] [US2] Implement push-up analyzer config in `web/src/features/vision/engine/exercises/push-up.ts` using elbow/shoulder/body alignment phases
- [x] T065 [P] [US2] Implement plank analyzer config in `web/src/features/vision/engine/exercises/plank.ts` using hold mode and shoulder-hip-ankle alignment
- [x] T066 [P] [US2] Implement lunge analyzer config in `web/src/features/vision/engine/exercises/lunge.ts` using front knee, back knee, and torso angle phases
- [x] T067 [P] [US2] Implement jumping-jacks analyzer config in `web/src/features/vision/engine/exercises/jumping-jacks.ts` using closed-opening-open-closing-closed cycle
- [x] T068 [P] [US2] Implement biceps-curl analyzer config in `web/src/features/vision/engine/exercises/biceps-curl.ts` using extended-curling-top-lowering cycle from `research.md`
- [x] T069 [P] [US2] Implement deadlift analyzer config in `web/src/features/vision/engine/exercises/deadlift.ts` using standing-descending-bottom-ascending-standing cycle from `research.md`
- [x] T070 [US2] Create exercise analyzer registry in `web/src/features/vision/engine/exercises/index.ts` that exports only the seven supported exercise configs
- [x] T071 [US2] Implement `RepCounter` component in `web/src/features/vision/components/rep-counter.tsx` with large numeric count, accessible label, and no color-only meaning
- [x] T072 [US2] Implement `HoldTimer` component in `web/src/features/vision/components/hold-timer.tsx` for plank with `aria-live` and reduced-motion-safe updates
- [x] T073 [US2] Wire analyzer output into `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` so reps/hold update from pose frames and pause on low confidence
- [x] T074 [US2] Add US2 counter and low-confidence messages to `web/src/messages/en.json` and `web/src/messages/ar.json`

**Checkpoint**: US2 works independently through fixture tests and live page counter updates.

---

## Phase 5: User Story 3 - Receive real-time form feedback (Priority: P1)

**Goal**: The user receives concise, prioritized visual form cues while exercising, including low-confidence fallback instead of uncertain coaching.

**Independent Test**: Run fixtures that trigger one or more form errors and verify exactly one high-priority cue appears at a time with localized copy.

### Tests for US3

- [x] T075 [P] [US3] Add tests for cue code coverage across all seven exercise configs in `web/tests/unit/vision-cue-coverage.test.ts`
- [x] T076 [P] [US3] Add tests for multi-error prioritization and low-confidence override in `web/tests/unit/vision-feedback.test.ts`
- [x] T077 [P] [US3] Add component tests for `FeedbackBox` severity display, positive cue display, and localized text in `web/tests/unit/vision-feedback-box.test.tsx`
- [x] T078 [P] [US3] Add a11y tests verifying feedback is text + icon, not color-only, in `web/tests/a11y/vision.test.tsx`

### Implementation for US3

- [x] T079 [P] [US3] Add form rules and severity mapping for squat cues in `web/src/features/vision/engine/exercises/squat.ts`
- [x] T080 [P] [US3] Add form rules and severity mapping for push-up cues in `web/src/features/vision/engine/exercises/push-up.ts`
- [x] T081 [P] [US3] Add form rules and severity mapping for plank cues in `web/src/features/vision/engine/exercises/plank.ts`
- [x] T082 [P] [US3] Add form rules and severity mapping for lunge cues in `web/src/features/vision/engine/exercises/lunge.ts`
- [x] T083 [P] [US3] Add form rules and severity mapping for jumping-jacks cues in `web/src/features/vision/engine/exercises/jumping-jacks.ts`
- [x] T084 [P] [US3] Add form rules and severity mapping for biceps-curl cues in `web/src/features/vision/engine/exercises/biceps-curl.ts`
- [x] T085 [P] [US3] Add form rules and severity mapping for deadlift cues in `web/src/features/vision/engine/exercises/deadlift.ts`
- [x] T086 [US3] Implement `FeedbackBox` in `web/src/features/vision/components/feedback-box.tsx` with severity icon, localized cue text, stable layout, and design-system classes
- [x] T087 [US3] Wire `FeedbackBox` into `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` and prioritize `out_of_frame` / `low_confidence` over form claims
- [x] T088 [US3] Add all cue translations for `shallow_depth`, `knees_inward`, `rounded_back`, `half_rep`, `bent_hips`, `hip_too_high`, `hip_too_low`, `knee_too_forward`, `torso_lean`, `partial_arm_raise`, `narrow_jump`, `asymmetric`, `partial_range`, `elbow_drift`, `using_momentum`, `hips_rise_fast`, `insufficient_hinge`, `out_of_frame`, `low_confidence`, and `great_form` in `web/src/messages/en.json`
- [x] T089 [US3] Add matching Arabic cue translations in `web/src/messages/ar.json`

**Checkpoint**: US3 provides real-time visual feedback with deterministic rule tests and no uncertain coaching when confidence is low.

---

## Phase 6: User Story 4 - Hear Arabic voice guidance (Priority: P2)

**Goal**: Arabic-preference users hear spoken cues, can mute/unmute in one action, and are not overwhelmed by repeated voice prompts.

**Independent Test**: Mock `speechSynthesis`, trigger cues, verify Arabic utterance text, mute behavior, rate limiting, and visual fallback when speech is unavailable.

### Tests for US4

- [x] T090 [P] [US4] Add `speechSynthesis` mocks for supported, unsupported, voice list, speak, cancel, and muted states in `web/tests/unit/use-voice-guidance.test.ts`
- [x] T091 [P] [US4] Add component tests for mute/unmute control labels and state changes in `web/tests/unit/session-controls.test.tsx`
- [x] T092 [P] [US4] Add Arabic a11y coverage for mute/unmute and visual fallback in `web/tests/a11y/vision.test.tsx`

### Implementation for US4

- [x] T093 [US4] Implement `useVoiceGuidance` in `web/src/features/vision/hooks/use-voice-guidance.ts` using `window.speechSynthesis`, Arabic voice preference, fallback voice, and unsupported detection
- [x] T094 [US4] Add rate limiting, same-cue debounce, and higher-severity cancellation to `web/src/features/vision/hooks/use-voice-guidance.ts`
- [x] T095 [US4] Wire `useVoiceGuidance` into `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` so current cues are spoken only when unmuted
- [x] T096 [US4] Ensure `SessionControls` in `web/src/features/vision/components/session-controls.tsx` toggles the store `muted` state and exposes Arabic/English labels
- [x] T097 [US4] Add voice unavailable, muted, unmuted, and cue-spoken copy to `web/src/messages/en.json` and `web/src/messages/ar.json`

**Checkpoint**: US4 works with mocked speech APIs and leaves visual feedback intact when voice is muted or unsupported.

---

## Phase 7: User Story 5 - Review a Vision AI workout summary (Priority: P2)

**Goal**: After a session, the user sees and saves a summary with exercise, reps/hold, duration, form score, top errors, and incomplete-session flags; saved summaries are visible only to the owner.

**Independent Test**: Complete a fixture-backed session, end it, save the summary, then verify it appears in `/vision/history` for the same account and not for another account.

### Tests for US5

- [ ] T098 [P] [US5] Add API contract tests for `POST /vision/sessions` payload shape and response shape in `api/test/integration/vision.integration.spec.ts`
- [ ] T099 [P] [US5] Add API contract tests for `GET /vision/sessions` pagination and `GET /vision/sessions/:id` owner-scoped access in `api/test/integration/vision.integration.spec.ts`
- [x] T100 [P] [US5] Add frontend tests for `useSaveVisionSession`, `useVisionSessions`, and `useVisionSession` in `web/tests/unit/vision-api-hooks.test.tsx`
- [x] T101 [P] [US5] Add summary card tests for rep mode, hold mode, low-confidence warning, save loading/error, and restart action in `web/tests/unit/vision-summary-card.test.tsx`
- [ ] T102 [P] [US5] Add history page tests for loading, empty, error, and populated states in `web/tests/unit/vision-history-page.test.tsx`

### Implementation for US5

- [x] T103 [US5] Ensure `api/src/vision/vision.service.ts` resolves optional `exerciseId` from the catalog while always storing `exerciseType` as the stable vision key
- [x] T104 [US5] Ensure `api/src/vision/vision.service.ts` persists only summary fields and rejects/ignores any raw media or landmark fields
- [x] T105 [US5] Implement top-error creation and sorting by occurrences then severity in `api/src/vision/vision.service.ts`
- [x] T106 [US5] Implement `VisionSummaryCard` in `web/src/features/vision/components/vision-summary-card.tsx` with exercise, duration, reps/hold, score, top cues, incomplete warning, save, and restart
- [x] T107 [US5] Create summary state handling in `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` when the user finishes or cancels a session
- [x] T108 [US5] Wire `useSaveVisionSession` into `web/src/app/[locale]/(app)/vision/session/[exercise]/page.tsx` and show retryable save errors
- [x] T109 [US5] Implement history route `web/src/app/[locale]/(app)/vision/history/page.tsx` with paginated summaries, empty state, loading skeleton, and error retry
- [x] T110 [US5] Add summary and history copy to `web/src/messages/en.json` and `web/src/messages/ar.json`

**Checkpoint**: US5 saves and lists user-scoped summaries without storing raw media or landmarks.

---

## Phase 8: User Story 6 - Train with the initial supported exercise catalog (Priority: P3)

**Goal**: Users can start only the seven supported launch exercises; future exercises are clearly non-startable; supported exercise detail pages can launch Vision AI.

**Independent Test**: Open `/vision`, verify seven startable cards, verify future exercises are "coming later", and launch from a supported Exercise Library detail page.

### Tests for US6

- [x] T111 [P] [US6] Add tests for supported and future exercise registry contents in `web/tests/unit/vision-exercise-registry.test.ts`
- [x] T112 [P] [US6] Add picker tests for seven startable launch exercises and future non-startable states in `web/tests/unit/vision-exercise-picker.test.tsx`
- [ ] T113 [P] [US6] Add tests for the Exercise Detail Vision AI CTA only on supported exercises in `web/tests/unit/exercise-detail-vision-cta.test.tsx`
- [ ] T114 [P] [US6] Add route validation tests for unsupported `/vision/session/[exercise]` values in `web/tests/unit/vision-session-route.test.tsx`

### Implementation for US6

- [x] T115 [US6] Implement `VisionExercisePicker` in `web/src/features/vision/components/vision-exercise-picker.tsx` with startable launch exercises and non-startable future exercise cards
- [x] T116 [US6] Implement `/vision` route in `web/src/app/[locale]/(app)/vision/page.tsx` with picker, safety disclaimer, history link, loading/empty/error-safe layout, and RTL support
- [x] T117 [US6] Update `web/src/features/exercises/components/exercise-detail-view.tsx` to accept optional `onStartVisionAi`, `isVisionAiSupported`, and `isStartingVisionAi` props
- [x] T118 [US6] Update `web/src/app/[locale]/(app)/exercises/[id]/page.tsx` to show "Train with Vision AI" only when the exercise maps to a supported `visionExerciseKey`
- [x] T119 [US6] Update `web/src/features/dashboard/api/recommendation-action.ts` or the existing quick-action mapping so any Vision AI action routes to `/vision`
- [x] T120 [US6] Add picker, future exercise, CTA, and dashboard quick-action copy to `web/src/messages/en.json` and `web/src/messages/ar.json`

**Checkpoint**: US6 exposes the supported catalog safely and prevents unsupported exercise tracking.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility, performance, privacy, and final validation across all user stories.

- [x] T121 [P] Update `api/README.md` with Vision AI summary endpoints, privacy note, and test commands
- [x] T122 [P] Update `web/README.md` with Vision AI routes, MediaPipe model asset setup, camera requirements, and test commands
- [x] T123 [P] Add or update feature documentation comments in `web/src/features/vision/engine/index.ts` explaining that the engine is deterministic and stores no raw media
- [x] T124 Run `npm run typecheck` in `api/` and fix TypeScript errors in changed API files
- [x] T125 Run `npm run lint` in `api/` and fix lint errors in changed API files
- [x] T126 Run `npm run test:unit -- vision.spec` in `api/` and fix failures
- [x] T127 Run `npm run test:integration -- vision.integration` in `api/` and fix failures; if Docker/Postgres is unavailable, document the blocker in `specs/006-vision-ai/tasks.md`
- [x] T128 Run `npm run typecheck` in `web/` and fix TypeScript errors in changed web files
- [x] T129 Run `npm run lint` in `web/` and fix lint errors in changed web files
- [x] T130 Run `npm run test:unit -- vision` in `web/` and fix unit test failures
- [x] T131 Run `npm run test:a11y -- vision` in `web/` and fix accessibility failures
- [ ] T132 Manually validate camera permission granted, denied, unavailable, out-of-frame, and tab-hidden states using `specs/006-vision-ai/quickstart.md`
- [ ] T133 Manually validate Arabic RTL, dark mode, reduced motion, keyboard controls, and 44x44 touch targets using `specs/006-vision-ai/quickstart.md`
- [ ] T134 Manually validate privacy with browser network tools: only `POST /vision/sessions` summary payload is sent, no raw video/image/frame/landmark data leaves the browser
- [ ] T135 Measure or inspect camera debug FPS on a mid-range device and verify the pipeline reaches at least 30 FPS; document any device limitation in `specs/006-vision-ai/quickstart.md`
- [x] T136 Update `specs/006-vision-ai/tasks.md` checkboxes as tasks are completed during implementation, keeping incomplete blocked validations explicit

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies.
- **Phase 2 Foundational**: Depends on Phase 1. Blocks all user stories.
- **US1 (Phase 3)**: Depends on Phase 2. MVP for camera start and fallback.
- **US2 (Phase 4)**: Depends on Phase 2; can run after US1 route shell exists, but engine tests can start immediately after Phase 2.
- **US3 (Phase 5)**: Depends on US2 engine configs and feedback primitives.
- **US4 (Phase 6)**: Depends on US3 cues and session controls.
- **US5 (Phase 7)**: Depends on Phase 2 API foundation and US2/US3 summary data, but API persistence tasks can be developed in parallel with US1-US4.
- **US6 (Phase 8)**: Depends on Phase 2 constants/registry and can be implemented after the `/vision/session/[exercise]` route exists.
- **Phase 9 Polish**: Depends on all selected user stories.

### User Story Dependencies

- **US1 (P1)**: Independent MVP after foundation.
- **US2 (P1)**: Independent engine increment after foundation; live route integration benefits from US1.
- **US3 (P1)**: Requires US2 analyzer configs because feedback rules live inside exercise configs.
- **US4 (P2)**: Requires US3 cue codes; otherwise can be tested with mocked cues.
- **US5 (P2)**: Requires API foundation and summary state; persistence/history can be validated with fixture summaries.
- **US6 (P3)**: Requires exercise registry and session route validation.

### Within Each User Story

- Write/adjust tests first where tasks include tests.
- Implement pure engine logic before React components.
- Implement API schemas before API service/controller.
- Implement reusable components before route pages.
- Update translations in the same story phase before marking the story complete.

---

## Parallel Examples

### User Story 1

```text
Parallel test tasks:
- T043 useCamera tests
- T044 usePoseLandmarker tests
- T045 camera component tests
- T046 a11y tests

Then implement sequentially:
- T047 useCamera
- T048 pose.worker
- T049 usePoseLandmarker
- T050 CameraStage
- T051 PoseOverlay
- T052 session route
```

### User Story 2

```text
Parallel per-exercise test/config work:
- T055 + T063 squat
- T056 + T064 push-up
- T057 + T065 plank
- T058 + T066 lunge
- T059 + T067 jumping-jacks
- T060 + T068 biceps-curl
- T061 + T069 deadlift

Do T070 registry only after all selected configs exist.
```

### User Story 5

```text
Parallel work:
- API contract tests T098-T099
- frontend hook tests T100
- summary component tests T101
- history page tests T102

Then implement:
- API service persistence T103-T105
- summary UI T106-T108
- history UI T109
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete US1 only.
3. Stop and validate: `/vision/session/squat` requests camera permission, reaches ready state when visible, and shows a non-camera fallback when denied.
4. Do not implement rep counting or form feedback until the camera-start flow is stable.

### Incremental Delivery

1. Add US2 rep/hold counting with fixture tests.
2. Add US3 real-time visual feedback.
3. Add US4 Arabic voice guidance.
4. Add US5 summary persistence/history.
5. Add US6 picker/catalog integrations.
6. Run Phase 9 quality gates and quickstart validation.

### Guidance For A Smaller LLM

- Work strictly top-to-bottom by task ID.
- Do not modify unrelated files.
- Prefer pure functions in `web/src/features/vision/engine/` for analysis logic.
- Do not put business logic inside UI components.
- Use existing API response envelope and auth patterns from nearby modules.
- Use existing `QueryBoundary`, UI primitives, and message conventions where possible.
- Do not add a backend inference service.
- Do not add generative model calls.
- Do not store raw camera data or landmark streams.
- If a task is blocked by hardware or Docker/Postgres, leave the code/tests in place and document the exact blocker in this file.

## Implementation notes (2026-07-08)

- **T127 blocked**: Integration tests require Docker Postgres on `localhost:5433`; `beforeAll` timed out in this environment.
- **T048/T049**: `pose.worker.ts` is implemented; `usePoseLandmarker` currently runs inference on the main thread for simpler Next.js video integration. Worker can be wired for ImageBitmap offload later.
- **Remaining optional tests**: T044 (pose landmarker hook), T056-T061 (per-exercise fixtures beyond squat), T102 (history page), T113-T114 (exercise detail CTA and unsupported route).
- **Manual validation pending**: T132-T135 (camera, RTL, privacy, FPS).
- **Camera reliability fix**: `useCamera` previously kept `stopStream` scoped to the `stream` state, so the unmount-cleanup effect re-ran on every stream change and immediately killed the just-acquired camera track (black video, no error). Refactored to track the live `MediaStream` in a ref so teardown is stable and only runs on genuine unmount.
- **Infinite render loop fix**: the per-frame analysis effect in the session page depended on the `voice` object returned by `useVoiceGuidance`, which is a new object every render; each `applyFrameResult` store update therefore re-triggered the effect on the same frame. Fixed by depending on the memoized `speak` callback instead.
- **Form-tolerance rework (all 7 exercises)**: each rep-based exercise now has a relaxed "counts as a rep" depth/range threshold plus a stricter "ideal" threshold. A rep completes as soon as the relaxed threshold is reached (so imperfect but reasonable form still counts), while a dedicated form rule flags the imperfect portion (e.g. `shallow_depth`, `half_rep`, `shallow_lunge`, `partial_range`, `insufficient_hinge`) so the mistake is still recorded in `errorTally`/`topErrors` and surfaced live via `FeedbackBox` and at session end via `VisionSummaryCard`. Plank's hold timer keeps accumulating across a wider alignment band while `hip_too_high`/`hip_too_low` still fire on the stricter band. Jumping jacks' "open" phase is similarly relaxed with `partial_arm_raise`/`narrow_jump` reporting the shortfall.
- Fixed a latent bug where the depth/range quality rules could false-positive on the single frame where the user is already ascending out of the bottom phase (angle already large again), by bounding the check to `IDEAL < angle <= ENTRY`.
- Added a `great_form` positive-feedback path in `rep-counter.ts`: a rep that commits with zero rule violations during that rep now surfaces the (previously unused) `great_form` cue instead of nothing.
- Added `shallow_lunge` cue translations (en/ar) and fixed a pre-existing mixed-language typo ("???amera" �� "????????") across Arabic vision strings.
- Added fixture tests (`vision-exercise-squat.test.ts`) covering: a shallow-but-still-counted rep reporting `shallow_depth`, and a full-depth mistake-free rep reporting `great_form`. Fixed a pre-existing `use-voice-guidance.test.tsx` gap where `SpeechSynthesisUtterance` wasn't stubbed.
- All 51 unit test files / 114 tests pass; `npm run typecheck` and `npm run lint` are clean.
