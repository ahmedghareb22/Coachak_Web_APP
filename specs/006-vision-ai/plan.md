# Implementation Plan: Vision AI

**Branch**: `006-vision-ai` | **Date**: 2026-07-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-vision-ai/spec.md`

## Summary

Build Coachak's real-time AI personal trainer: a camera-guided coaching surface that watches the user through their device camera, detects body pose, counts repetitions (or hold time for plank), analyzes form against exercise-specific rules, delivers concise Arabic-first coaching cues (visual + spoken), and produces a saved workout summary. Launch scope is seven exercises — squat, biceps curl, push-up, deadlift, lunge, plank, jumping jacks.

Technical approach: the entire vision pipeline runs **client-side in the browser** for privacy and latency — MediaPipe Pose Landmarker (via `@mediapipe/tasks-vision`, WASM + GPU delegate) produces 33 landmarks per frame at ≥30 FPS; a per-exercise **Angle Engine → State Machine → Rule Engine → Feedback Generator** pipeline (from `AI_FORM_ANALYSIS_SPEC.md`) computes reps, form score, and prioritized cues without any server round-trip or raw-video upload. A new web `features/vision` module owns the camera, pose worker, per-exercise analyzers, a Zustand `vision-session-store` for ephemeral session state (reps, current cue, score, hold timer), and Web Speech API voice guidance. Only the **summary** (exercise, reps/hold, score, top errors, duration) is persisted via a new NestJS `vision` module that extends the existing `FormAnalysisSession` / `FormAnalysisError` tables. Routes live under `/vision/*` and link from the Exercise Library and Dashboard Quick Actions. The feature degrades gracefully when the camera is unavailable, keeping the Milestone 5 non-camera workout flow fully usable.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS (both `api/` and `web/`)

**Primary Dependencies**:
- Web: Next.js 16 (App Router), React 19, `@mediapipe/tasks-vision` (Pose Landmarker), TanStack Query, Zustand, next-intl, TailwindCSS + design tokens, shadcn/ui primitives, Lucide icons, Framer Motion (within motion rules). Browser `MediaDevices.getUserMedia` (camera) and Web Speech API `SpeechSynthesis` (Arabic voice).
- API: NestJS 11, Prisma (PostgreSQL), Zod, Pino.

**Storage**: PostgreSQL via Prisma. Extends the existing `FormAnalysisSession` and `FormAnalysisError` tables (add exercise linkage, duration/hold, tracking mode, confidence note, aborted flag). Reuses `Exercise` catalog for mapping supported vision exercises and `User` (injuries, preferredLanguage) from onboarding. **No raw video, image frames, or landmark streams are stored** — only the numeric/textual summary.

**Testing**: API — Jest (unit) + Supertest (integration). Web — Vitest + React Testing Library + jest-axe (a11y). Pure analyzer logic (angle math, state machines, rep counting, rule evaluation) covered by deterministic unit tests using recorded landmark fixtures. Contracts validated via quickstart scenarios (manual camera walkthrough where hardware is required).

**Target Platform**: Responsive web with camera (mobile 0–767 → wide 1536+), Arabic-first RTL + English LTR, light + dark mode. Requires a secure context (HTTPS/localhost) for camera + WASM.

**Project Type**: Web application (separate `api/` backend + `web/` frontend), matching the existing monorepo layout.

**Performance Goals**: Pose pipeline sustains **≥30 FPS** on mid-range mobile (constitution VI); rep count decision latency < 100ms per detected transition; repositioning warning shown within 2s of the user leaving frame (SC-003); Arabic voice cue starts < 1s after an eligible trigger (SC-005); summary rendered < 3s after session end (SC-007); ready-to-train reachable < 30s (SC-001). Camera screen interactive < 2s after model load; model assets lazy-loaded and cached.

**Constraints**: All pose/form processing is on-device — no landmark or frame data leaves the browser. No generative-AI (Gemini/Model Router) calls in this milestone. One active vision exercise at a time. Vision AI is coaching assistance only (no medical/diagnosis claims). Camera unavailable → graceful fallback to Milestone 5 workout logging. Weight/units not applicable (bodyweight/form focus). Rep counting only increments on a full state-machine cycle to avoid false counts.

**Scale/Scope**: ~4 new routes, 1 backend module (extends 2 existing tables), 1 frontend feature module, 7 per-exercise analyzer configs, ~4 TanStack Query hooks, 1 Zustand session store, a pose Web Worker, bilingual copy in a `vision` message namespace.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: Camera screen follows design system §21 "Camera Experience" and "Camera Components" — fullscreen camera, pose skeleton overlay, top exercise name + timer, bottom feedback box (rounded, blue background, white text), rep counter, pause/finish controls, and a summary screen (exercise, duration, reps, form score, mistakes, recommendations, restart/save). Feedback priority ladder Danger → Warning → Correction → Positive. Lucide icons only; motion within 150–350ms; AI gradient not used (this is a camera/coaching surface, not an AI Coach chat surface).
- [x] **Arabic-First i18n**: All UI copy and all coaching cues live under a `vision` namespace in `ar.json` + `en.json`; voice guidance defaults to Arabic (IBM Plex Sans Arabic for text). Overlay and controls mirror correctly in RTL using logical properties. No hardcoded strings; cue codes map to localized messages.
- [x] **AI-Platform Mediation**: This milestone uses **on-device MediaPipe pose detection + a deterministic rule engine**, not a generative model, so it does not route through the Context/Prompt/Model-Router pipeline — that principle governs generative model calls, which this feature makes none of. No model calls or prompts on the frontend. (Documented in Complexity Tracking for transparency.)
- [x] **Component-Driven**: Reusable components (`CameraStage`, `PoseOverlay`, `RepCounter`, `FeedbackBox`, `VisionExercisePicker`, `VisionSummaryCard`, `CameraPermissionState`) with skeleton/empty/permission-denied/low-confidence/error states. Pose/analysis logic lives in hooks + pure analyzer modules and a Web Worker, never inside UI components.
- [x] **Accessibility**: WCAG AA contrast on overlays and feedback box; cues are text + icon (not color-only); rep counter and hold timer announced via `aria-live`; keyboard-operable start/pause/mute/finish controls with 44×44 targets; reduced-motion disables skeleton pulse/decorative motion; voice guidance is muteable; camera-denied path is fully usable. Verified with jest-axe in AR + EN.
- [x] **Performance Budgets**: Pose pipeline ≥30 FPS via WASM SIMD + GPU delegate, running in a Web Worker to keep the main thread free; frames processed at capped resolution; model assets lazy-loaded and cached; no per-frame network calls. Budget verified before release.
- [x] **Quality Gates**: Spec exists and validated (16/16 checklist). TypeScript strict, lint clean; unit tests for analyzers (fixtures) + integration tests for the summary API + a11y tests planned. Approved stack only (MediaPipe is the constitution-approved browser pose library).

**Result**: PASS (initial). One clarifying note recorded in Complexity Tracking (on-device vision vs. AI-mediation principle) — not a violation.

**Post-Design Re-check**: PASS. Design reuses existing `FormAnalysisSession`/`FormAnalysisError` tables (extended, not replaced), follows the established NestJS feature-module and web `features/*` + Zustand-store patterns from M4/M5, and introduces no new architectural layer. The Web Worker is an implementation detail within the existing frontend, not a new service.

## Project Structure

### Documentation (this feature)

```text
specs/006-vision-ai/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── vision-sessions.md      # Save/list/get vision summaries (API)
│   └── vision-engine.md        # Client analyzer contract (per-exercise config, cue codes, events)
├── checklists/
│   └── requirements.md  # From /speckit.specify
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
api/
├── prisma/
│   ├── schema.prisma                        # extend FormAnalysisSession + FormAnalysisError
│   └── seed/seed.ts                         # ensure 7 supported exercises exist in catalog
├── src/
│   ├── vision/                              # NEW module
│   │   ├── vision.module.ts
│   │   ├── vision.controller.ts             # POST /vision/sessions, GET /vision/sessions, GET /vision/sessions/:id
│   │   ├── vision.service.ts                # persist + list user-scoped summaries
│   │   └── schemas/
│   │       ├── create-vision-session.schema.ts   # Zod: exercise, mode, reps/hold, score, topErrors, duration, aborted
│   │       └── vision-session-view.schema.ts
│   ├── app.module.ts                        # register VisionModule
│   └── (dashboard.service.ts)               # OPTIONAL: surface recent vision sessions later (out of scope note)
└── test/
    ├── unit/
    │   └── vision.spec.ts                   # schema validation + service mapping
    └── integration/
        └── vision.integration.spec.ts       # contract for /vision/sessions

web/
├── public/models/                           # MediaPipe pose_landmarker task asset (lazy-loaded/cached)
├── src/
│   ├── app/[locale]/(app)/vision/
│   │   ├── page.tsx                         # Vision exercise picker (7 supported + "coming later")
│   │   ├── session/[exercise]/page.tsx      # Live camera coaching session
│   │   └── history/page.tsx                 # Past vision summaries (own account)
│   ├── features/vision/                     # NEW feature module
│   │   ├── api/
│   │   │   ├── use-save-vision-session.ts
│   │   │   ├── use-vision-sessions.ts
│   │   │   ├── use-vision-session.ts
│   │   │   └── types.ts
│   │   ├── engine/                          # pure, framework-free, unit-tested
│   │   │   ├── angles.ts                     # angle(A,B,C) + landmark helpers
│   │   │   ├── landmarks.ts                  # MediaPipe landmark index map + confidence gating
│   │   │   ├── state-machine.ts              # generic phase state machine
│   │   │   ├── rep-counter.ts                # rep/hold counting from phase cycles
│   │   │   ├── feedback.ts                   # cue prioritization + rate limiting
│   │   │   └── exercises/                    # one analyzer config per supported exercise
│   │   │       ├── squat.ts
│   │   │       ├── biceps-curl.ts
│   │   │       ├── push-up.ts
│   │   │       ├── deadlift.ts
│   │   │       ├── lunge.ts
│   │   │       ├── plank.ts
│   │   │       ├── jumping-jacks.ts
│   │   │       └── index.ts                  # registry: exercise → config + tracking mode
│   │   ├── hooks/
│   │   │   ├── use-camera.ts                  # getUserMedia + permission states
│   │   │   ├── use-pose-landmarker.ts         # worker bridge, per-frame landmarks
│   │   │   └── use-voice-guidance.ts          # SpeechSynthesis, Arabic voice, mute, rate limit
│   │   ├── workers/
│   │   │   └── pose.worker.ts                 # runs MediaPipe off the main thread
│   │   ├── components/
│   │   │   ├── camera-stage.tsx
│   │   │   ├── pose-overlay.tsx
│   │   │   ├── rep-counter.tsx
│   │   │   ├── feedback-box.tsx
│   │   │   ├── hold-timer.tsx                 # plank
│   │   │   ├── camera-permission-state.tsx
│   │   │   ├── vision-exercise-picker.tsx
│   │   │   ├── session-controls.tsx          # start/pause/mute/finish
│   │   │   └── vision-summary-card.tsx
│   │   └── stores/
│   │       └── vision-session-store.ts       # reps, hold, phase, current cue, score, muted, status
│   ├── features/exercises/components/         # UPDATE: "Train with Vision AI" entry when supported
│   ├── features/dashboard/api/recommendation-action.ts   # UPDATE: route Vision AI Quick Action
│   └── messages/{ar,en}.json                  # + vision namespace (UI + cue codes)
└── tests/
    ├── unit/
    │   ├── vision-angles.test.ts
    │   ├── vision-state-machine.test.ts
    │   ├── vision-rep-counter.test.ts
    │   ├── vision-feedback.test.ts
    │   └── vision-exercise-*.test.ts          # per-exercise from landmark fixtures
    └── a11y/
        └── vision.test.tsx                    # picker + camera controls + summary, AR + EN
```

**Structure Decision**: Web-application layout matching the existing `api/` + `web/` split. The heavy lifting is a client-side, framework-free `features/vision/engine` (pure functions + fixtures = fast, deterministic tests) driven by a Web Worker for the MediaPipe pipeline; ephemeral session state lives in a Zustand store; only summaries are persisted through a thin NestJS `vision` module extending the pre-existing `FormAnalysisSession`/`FormAnalysisError` tables.

## Key Design Decisions (summary — details in research.md)

1. **On-device pipeline, privacy by default**: MediaPipe Pose runs entirely in the browser; no frames/landmarks are uploaded. Only the summary is persisted, matching `AI_FORM_ANALYSIS_SPEC.md` ("Do not store raw video").
2. **Pure engine + Web Worker**: Angle/state/rep/rule logic is framework-free and unit-tested against recorded landmark fixtures; MediaPipe inference runs in a Web Worker to protect the 30 FPS main-thread budget.
3. **Rule engine from `AI_FORM_ANALYSIS_SPEC.md`**: Squat, push-up, plank, lunge, jumping jacks ship with the documented angles/states/errors. Biceps curl and deadlift rules are defined in research.md (extending the spec) since the source doc details only five.
4. **Rep vs. hold tracking mode**: Rep-based exercises count one rep per full state-machine cycle; plank uses a hold timer. Counting suspends on low landmark confidence / out-of-frame (FR-010/FR-011).
5. **Feedback prioritization + rate limiting**: One cue at a time using the Danger → Warning → Correction → Positive ladder; voice cues are debounced so repeated issues don't overwhelm the user (FR-013/FR-017).
6. **Arabic-first voice via Web Speech API**: `SpeechSynthesis` with an Arabic voice when available; visual cues always render as fallback; a single mute/unmute control (FR-015/FR-016, SC-006).
7. **Extend existing form-analysis tables**: Add exercise linkage, tracking mode, duration/hold seconds, confidence/aborted flags to `FormAnalysisSession`; keep `FormAnalysisError` for top errors — avoids a parallel schema and keeps summaries user-scoped (FR-023/FR-024).
8. **Graceful degradation & safety**: Camera denied/unavailable → instructive fallback linking to Milestone 5 workout logging; injury-aware warning before starting a conflicting exercise; visible "coaching assistance, not medical advice" disclaimer (FR-003/FR-028/FR-029/FR-030).

## Complexity Tracking

> No constitution violations. One clarification recorded for reviewer transparency.

| Item | Why it is not a violation | Notes |
|------|---------------------------|-------|
| Vision pipeline does not route through Context Engine → Prompt Builder → Model Router | Principle III governs **generative model** interactions; this feature performs **on-device pose detection + deterministic rule-based analysis** with zero model calls and no prompts | MediaPipe is the constitution-approved browser pose library (Technology Constraints); if a future generative "AI coaching narrative" is added, it MUST flow through the mediated pipeline |
