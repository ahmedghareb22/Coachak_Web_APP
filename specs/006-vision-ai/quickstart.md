# Quickstart & Validation: Vision AI

This guide validates Milestone 6 end-to-end. It combines automated checks (engine, API, a11y) with a manual camera walkthrough (camera + pose require real hardware and cannot run in CI). See `contracts/` and `data-model.md` for details rather than duplicating them here.

## Prerequisites

- Docker Desktop running (PostgreSQL + Redis) for the API.
- API and web dependencies installed.
- A device with a working camera, used over a **secure context** (`https://` or `http://localhost`) — required for `getUserMedia` and MediaPipe WASM.
- App language switchable between Arabic and English.

## Setup

```bash
# from repo root
docker compose up -d            # postgres + redis

# API
cd api
npm install
npx prisma migrate dev          # applies the FormAnalysisSession/Error extension
npm run start:dev               # http://localhost:3000

# Web (new terminal)
cd web
npm install
npm run dev                     # http://localhost:3001 (or configured port)
```

## Automated checks

```bash
# Web — engine unit tests (deterministic, fixture-driven; no camera needed)
cd web
npm run test -- vision-angles vision-state-machine vision-rep-counter vision-feedback vision-exercise

# Web — accessibility (picker, camera controls, summary; AR + EN)
npm run test -- a11y/vision

# API — schema + service unit + contract integration
cd ../api
npm run test -- vision.spec
npm run test:integration -- vision.integration
```

Expected: engine tests assert one rep per full cycle, no rep on partial range, hold accumulation for plank, confidence gating, single prioritized cue, and clamped 0–100 scoring. API tests assert user-scoped persistence, mode/field validation, ordering, and no cross-user reads.

## Manual camera walkthrough

Each scenario ties to a user story / acceptance criteria in `spec.md`.

### 1. Start a camera-coached exercise (US1)
1. Sign in, open `/vision`, pick **Squat**, start.
2. Verify a camera permission prompt + setup instructions appear **before** tracking.
3. Grant permission, stand fully in frame → status reaches **ready** and shows the exercise name.
4. Step partly out of frame → a repositioning instruction appears within ~2s (SC-003) and tracking does not start incorrectly.
5. Deny permission (or use a device without a camera) → friendly fallback with a link to non-camera workout logging (FR-003/FR-030).

### 2. Rep counting (US2)
1. Perform 10 full squats → rep counter increments only on completed reps.
2. Perform a shallow half-squat → count does **not** increase; a "go lower" cue appears.
3. Switch to **Plank** → a hold timer accumulates instead of counting reps.
4. Move out of frame mid-set → counting pauses and a return-to-frame prompt shows.

### 3. Real-time form feedback (US3)
1. Squat without depth → concise "go lower" cue.
2. Push-up with sagging hips → "keep body straight" cue.
3. Trigger two issues at once → only one prioritized cue shows at a time.
4. Obstruct the camera → "improve framing / low confidence" instead of a confident form judgement.

### 4. Arabic voice guidance (US4)
1. Set language to Arabic, start a session.
2. Trigger a cue → it is **spoken in Arabic** and shown on screen within ~1s (SC-005).
3. Mute → speech stops, visual cues continue (SC-006). Unmute → speech resumes.
4. Cause repeated issues → spoken cues are rate-limited (not spammed).

### 5. Workout summary (US5)
1. Finish the squat session → summary shows exercise, duration, total reps, form score, top mistakes, recommendations, and Save/Restart (design system Summary Screen).
2. Save → confirm it appears under `/vision/history` for **your** account only.
3. Finish a plank session → summary shows hold duration + stability feedback.
4. End a session while obstructed → summary is flagged as possibly incomplete (`lowConfidence`).

### 6. Supported catalog & scope guard (US6)
1. In `/vision`, confirm all seven launch exercises are startable: squat, biceps curl, push-up, deadlift, lunge, plank, jumping jacks.
2. Confirm future exercises (bench press, shoulder press, pull-ups, burpees, mountain climbers) are shown as "coming later" and are **not** startable (SC-009).
3. From an Exercise Library detail of a supported exercise, confirm a "Train with Vision AI" entry launches the session.

## Cross-cutting checks

- **RTL**: repeat scenario 1 and 5 in Arabic — overlay, feedback box, and controls mirror correctly.
- **Dark mode**: camera overlay and feedback box remain legible (WCAG AA).
- **Reduced motion**: skeleton pulse / decorative motion disabled; numeric rep counter and hold timer still update and are announced via `aria-live`.
- **Keyboard**: start, pause, mute, and finish controls are reachable and operable with visible focus and 44×44 targets.
- **Performance**: with the pose overlay active, the FPS indicator (debug) shows ≥30 FPS on a mid-range device; the main thread stays responsive (inference runs in the worker).
- **Privacy**: confirm via network inspector that **no** video/image/landmark data is sent to the API — only the summary `POST /vision/sessions`.
- **Safety**: the "coaching assistance, not medical advice" disclaimer is visible; selecting an exercise that conflicts with an onboarding injury shows a warning (FR-028/FR-029).

## Definition of done (this milestone)

- [ ] Seven exercises tracked with rep/hold counting and form cues.
- [ ] Arabic-first voice guidance, muteable and rate-limited.
- [ ] Summaries persisted user-scoped; history renders (empty/loading/error states).
- [ ] Camera-denied and low-confidence paths degrade gracefully; M5 workout flow unaffected.
- [ ] ≥30 FPS pipeline; no raw media leaves the browser.
- [ ] Engine unit + API integration + a11y tests green; TypeScript strict + lint clean.
