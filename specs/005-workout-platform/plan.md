# Implementation Plan: Workout Platform

**Branch**: `005-workout-platform` | **Date**: 2026-07-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-workout-platform/spec.md`

## Summary

Build Coachak's complete workout management surface: exercise library and details, live workout sessions with set logging and a rest timer, workout history, personal records, user-owned templates, weekly schedule, and exercise favorites. The platform answers "What can I do?", "What am I doing right now?", "What have I done?", and "What should I repeat?" for signed-in users.

Technical approach: extend the existing Prisma schema (`Workout`, `Exercise`, `WorkoutSet`) with session lifecycle fields and add new tables for templates, schedule, personal records, and favorites. Implement NestJS feature modules (`exercises`, `workouts`, `workout-templates`, `personal-records`) exposing the contracts in `contracts/`. On the web, add a `features/workouts` module (and `features/exercises` for the catalog) with TanStack Query hooks for server state and a dedicated Zustand store for the live session UI (rest timer, optimistic set queue). Routes under `/exercises` and `/workouts/*` replace the current "coming soon" placeholders and wire into Dashboard Quick Actions.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS (both `api/` and `web/`)

**Primary Dependencies**:
- Web: Next.js 16 (App Router), React 19, TanStack Query, Zustand, next-intl, TailwindCSS + design tokens, shadcn/ui primitives, Lucide icons, Framer Motion (within motion rules)
- API: NestJS 11, Prisma (PostgreSQL), Zod, class-validator, Pino

**Storage**: PostgreSQL via Prisma. Extends `Workout`, `Exercise`, `WorkoutSet`. Adds `WorkoutTemplate`, `WorkoutTemplateItem`, `WeeklyScheduleEntry`, `PersonalRecord`, `FavoriteExercise`. Reuses `User` (equipment, injuries, workoutDays from onboarding).

**Testing**: API — Jest (unit) + Supertest (integration). Web — Vitest + React Testing Library + jest-axe (a11y). Contract validated via quickstart scenarios.

**Target Platform**: Responsive web (mobile 0–767 → wide 1536+), Arabic-first RTL + English LTR, light + dark mode.

**Project Type**: Web application (separate `api/` backend + `web/` frontend), matching the existing monorepo layout.

**Performance Goals**: Exercise library search/filter p95 < 1s for catalogs up to 500 exercises (SC-005). Live session set save p95 < 200ms. History list paginated (20/page). Rest timer runs at 60 FPS with reduced-motion fallback. Initial workout screens interactive < 2s (constitution).

**Constraints**: No Vision AI (M6), no AI plan generation (M8). No direct model calls on the frontend. Weight stored in kg; display respects user locale formatting. Only one in-progress session per user. Dashboard workout counts must include only `completed` sessions after schema extension.

**Scale/Scope**: ~10 new routes, 4 backend modules, 2 frontend feature modules, 1 extended + 5 new DB tables, ~15 TanStack Query hooks, 1 Zustand session store, bilingual copy in `workouts` + `exercises` message namespaces.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: Workout cards, set rows, rest timer, PR badge, and empty states follow `COACHAK_DESIGN_SYSTEM.md` (Workout Card, Primary Button "Start Workout", motion 150–350ms). Lucide icons only. AI gradient reserved for AI Coach — not used in workout surfaces.
- [x] **Arabic-First i18n**: All UI copy under `workouts` and `exercises` namespaces in `ar.json` + `en.json`. Exercise catalog content served with locale-aware fields (`name`/`nameAr`, etc.). Logical CSS properties for RTL mirroring. No hardcoded strings.
- [x] **AI-Platform Mediation**: This milestone performs **no** AI model calls. Dashboard and AI context **consume** completed workouts via existing DB reads (`workout.source.ts`, dashboard aggregation). No prompts on the frontend.
- [x] **Component-Driven**: Reusable components (`ExerciseCard`, `SetRow`, `RestTimer`, `SessionSummary`, `WorkoutHistoryRow`, `TemplateCard`) with skeleton/empty/error states. Data fetching in TanStack Query hooks and NestJS services, not in UI components.
- [x] **Accessibility**: WCAG AA contrast; rest timer shows numeric countdown + label (not color-only); keyboard-operable set entry and timer controls; 44×44 touch targets; reduced-motion honored for timer animation and session transitions; verified with jest-axe in AR + EN.
- [x] **Performance Budgets**: Paginated library/history; debounced search (300ms); lazy media on exercise detail; client-side rest timer (no polling); optimistic set queue with retry on failure.
- [x] **Quality Gates**: Spec exists and validated (16/16 checklist). TypeScript strict, lint clean, unit + integration + a11y tests planned. Approved stack only — no deviations.

**Result**: PASS (initial). No violations → Complexity Tracking not required.

**Post-Design Re-check**: PASS. Design extends existing tables and follows established module/hook patterns from M4. One Zustand store for ephemeral session UI is consistent with existing `session-store.ts` / `ui-store.ts` usage and does not introduce a new architectural layer.

## Project Structure

### Documentation (this feature)

```text
specs/005-workout-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── exercises.md
│   ├── workouts-sessions.md
│   ├── workout-templates.md
│   ├── personal-records.md
│   └── favorites.md
├── checklists/
│   └── requirements.md  # From /speckit.specify
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
api/
├── prisma/
│   ├── schema.prisma                      # extend Workout/Exercise; +5 models
│   └── seed/seed.ts                       # richer exercise catalog, templates, PRs
├── src/
│   ├── exercises/                         # NEW module
│   │   ├── exercises.module.ts
│   │   ├── exercises.controller.ts        # GET /exercises, GET /exercises/:id
│   │   ├── exercises.service.ts
│   │   └── schemas/exercise-filters.schema.ts
│   ├── workouts/                          # NEW module
│   │   ├── workouts.module.ts
│   │   ├── workouts.controller.ts         # sessions, sets, history, active
│   │   ├── workouts.service.ts
│   │   ├── personal-records.service.ts    # PR detection on set save
│   │   ├── volume.util.ts                 # reps × weight helpers
│   │   └── schemas/
│   │       ├── create-workout.schema.ts
│   │       ├── log-set.schema.ts
│   │       └── workout-summary.schema.ts
│   ├── workout-templates/                 # NEW module
│   │   ├── workout-templates.module.ts
│   │   ├── workout-templates.controller.ts
│   │   ├── workout-templates.service.ts
│   │   └── schemas/
│   ├── personal-records/                  # NEW module (read-only list)
│   │   ├── personal-records.module.ts
│   │   ├── personal-records.controller.ts
│   │   └── personal-records.service.ts
│   ├── dashboard/dashboard.service.ts     # UPDATE: count only completed workouts
│   └── app.module.ts                      # register new modules
└── test/
    ├── unit/
    │   ├── exercises.spec.ts
    │   ├── workouts.spec.ts
    │   ├── personal-records.spec.ts
    │   ├── workout-templates.spec.ts
    │   └── volume.util.spec.ts
    └── integration/
        ├── exercises.integration.spec.ts
        ├── workouts.integration.spec.ts
        └── workout-templates.integration.spec.ts

web/
├── src/
│   ├── app/[locale]/(app)/
│   │   ├── exercises/
│   │   │   ├── page.tsx                   # Exercise Library
│   │   │   └── [id]/page.tsx              # Exercise Detail
│   │   └── workouts/
│   │       ├── page.tsx                   # Workouts home (start, active banner)
│   │       ├── session/[id]/page.tsx      # Live session
│   │       ├── history/page.tsx
│   │       ├── history/[id]/page.tsx
│   │       ├── records/page.tsx           # Personal Records
│   │       ├── templates/page.tsx
│   │       ├── templates/[id]/page.tsx
│   │       └── schedule/page.tsx          # Weekly schedule
│   ├── features/exercises/               # NEW feature module
│   │   ├── api/
│   │   │   ├── use-exercises.ts
│   │   │   ├── use-exercise-detail.ts
│   │   │   └── types.ts
│   │   └── components/
│   │       ├── exercise-card.tsx
│   │       ├── exercise-filters.tsx
│   │       ├── exercise-detail-view.tsx
│   │       └── favorite-toggle.tsx
│   ├── features/workouts/                # NEW feature module
│   │   ├── api/
│   │   │   ├── use-workouts.ts
│   │   │   ├── use-active-workout.ts
│   │   │   ├── use-workout-session.ts
│   │   │   ├── use-personal-records.ts
│   │   │   ├── use-templates.ts
│   │   │   ├── use-schedule.ts
│   │   │   └── types.ts
│   │   ├── components/
│   │   │   ├── workoutFallback.tsx
│   │   │   ├── set-row.tsx
│   │   │   ├── set-entry-form.tsx
│   │   │   ├── rest-timer.tsx
│   │   │   ├── session-exercise-panel.tsx
│   │   │   ├── session-summary.tsx
│   │   │   ├── workout-history-list.tsx
│   │   │   ├── pr-badge.tsx
│   │   │   ├── template-form.tsx
│   │   │   ├── template-card.tsx
│   │   │   └── weekly-schedule-grid.tsx
│   │   └── stores/
│   │       └── workout-session-store.ts   # rest timer, pending sets queue
│   ├── stores/                            # REUSED pattern
│   ├── features/dashboard/api/
│   │   └── recommendation-action.ts       # REMOVE /workouts from COMING_SOON
│   └── messages/{ar,en}.json              # + exercises, workouts namespaces
└── tests/
    ├── unit/
    │   └── workouts-*.test.ts(x)
    └── a11y/
        ├── exercises.test.tsx
        └── workout-session.test.tsx
```

**Structure Decision**: Web-application layout (Option 2), matching the existing `api/` + `web/` split. Backend follows the established feature-module pattern; frontend splits catalog (`features/exercises`) from training flows (`features/workouts`) mirroring nav entries (`/exercises`, `/workouts`). Live session ephemeral state lives in Zustand; persisted state via API + TanStack Query.

## Key Design Decisions (summary — details in research.md)

1. **Extend existing workout tables**: Add `status`, `startedAt`, `completedAt` to `Workout` rather than a parallel session table — keeps dashboard/AI context sources unified and matches seed data migration path.
2. **PR detection on set save**: `personal-records.service.ts` evaluates three metrics (`max_weight`, `max_reps`, `max_set_volume`) synchronously when a set is persisted; returns `newRecords[]` in the set-save response for in-session celebration (FR-022).
3. **Single active session**: DB partial unique index on `(userId)` where `status = in_progress`; starting a new session returns `409 ACTIVE_SESSION_EXISTS` with the existing session id unless `force=true`.
4. **Rest timer is client-only**: No API for timer state; Zustand + `requestAnimationFrame`/`setInterval` with reduced-motion static display — satisfies FR-013 without server round trips.
5. **Optimistic set queue**: Failed set saves stay in Zustand pending queue with retry UI (FR edge case: mid-session connectivity loss).
6. **Exercise i18n in DB**: Bilingual catalog via paired columns (`name`/`nameAr`, `instructions`/`instructionsAr`, `commonMistakes`/`commonMistakesAr`); API selects fields by `Accept-Language` or user `preferredLanguage`.
7. **Templates + schedule**: `WorkoutTemplate` + `WorkoutTemplateItem` for ordered exercises with defaults; `WeeklyScheduleEntry` one row per weekday per user, aligned with onboarding `workoutDays`.
8. **Dashboard compatibility**: Update `dashboard.service.ts` to count workouts where `status = completed` (and backfill seed/historical rows as `completed` in migration).

## Complexity Tracking

> No constitution violations — this section is intentionally empty.
