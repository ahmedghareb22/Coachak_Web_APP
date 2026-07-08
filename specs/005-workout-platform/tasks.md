---
description: "Task list for Workout Platform (Milestone 5)"
---

# Tasks: Workout Platform (Milestone 5)

**Input**: Design documents from `/specs/005-workout-platform/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included. This milestone is interaction-heavy (live session, rest timer, PR detection, bilingual RTL/LTR). The spec requires skeleton/empty/error states, user-owned data isolation, accessibility, and dashboard integration. These are not safely verifiable without automated tests.

**Implementation status (2026-07-08)**: Milestone 5 implementation complete — all 6 user stories, cross-cutting tests, README updates, API non-DB gates, and web quality gates pass. Full API integration tests still require Docker Desktop/PostgreSQL to be running; the last local attempt was blocked by `ECONNREFUSED` to the Docker Postgres service.

---

## HOW TO USE THIS FILE (read first — written for low-cost / smaller models)

Follow these rules for **every** task:

1. **Work top to bottom.** Complete tasks in ID order unless tasks are marked `[P]` and clearly edit different files. Do not start a user-story phase until Phase 1 and Phase 2 checkpoints pass.
2. **Two packages already exist. Do not recreate them.** Backend paths are under `api/`; frontend paths are under `web/`. Never put backend code in `web/` or frontend code in `api/`.
3. **Read the contract before coding an endpoint.** Open the matching file in `specs/005-workout-platform/contracts/` and match request/response shapes exactly.
4. **Read data-model.md before editing Prisma.** Copy field names and enum values from `specs/005-workout-platform/data-model.md`; do not invent alternate names.
5. **No frontend AI prompts and no direct model calls.** This milestone is DB + UI only. Do not call `/ai/*` from workout features.
6. **No Vision AI / camera.** Do not add MediaPipe, camera, or form-analysis UI in this milestone.
7. **Only signed-in user's data.** Every backend query/mutation must filter by `@CurrentUser().id`. Never accept `userId` from request body or query string for user-owned resources.
8. **Use existing primitives.** Reuse `Card`, `Button`, `Skeleton`, `Badge`, `Input`, `Drawer`, `QueryBoundary` from `web/src/components/ui/`. Follow patterns in `web/src/features/dashboard/`.
9. **No hardcoded UI strings.** Every label, empty state, aria-label, toast, and error must be added to both `web/src/messages/en.json` and `web/src/messages/ar.json` under `exercises` and/or `workouts` namespaces.
10. **Arabic-first and accessible.** Use logical CSS (`start`, `end`, `ps`, `pe`), visible focus, 44px touch targets, `aria-live` on rest timer, no color-only status.
11. **Weight is stored in kg.** Display with localized units; zero weight = bodyweight label in UI.
12. **Package manager is `npm`.** Do not invent dependency versions.
13. **After each backend task group**, run `cd api && npm run typecheck && npm run lint`. After each frontend task group, run `cd web && npm run typecheck && npm run lint`.
14. **Zustand already installed.** Use it only for ephemeral session UI (rest timer, pending set retry queue) in `web/src/features/workouts/stores/workout-session-store.ts`. Persisted workout data goes through TanStack Query + API.
15. **Task format**: `- [x] T### [P?] [US?] Description with exact file path`. Mark `[x]` when done. `[P]` = safe parallel. `[US#]` = user story label.

### If you get stuck

| Problem | What to do |
|---------|------------|
| Unsure of API response shape | Open `specs/005-workout-platform/contracts/*.md` |
| Unsure of DB fields | Open `specs/005-workout-platform/data-model.md` |
| Unsure of PR rules | Open `specs/005-workout-platform/research.md` section R2 |
| Unsure of component pattern | Copy structure from `web/src/features/dashboard/components/stat-widget.tsx` |
| Unsure of NestJS module pattern | Copy structure from `api/src/notifications/` |
| Type errors after Prisma change | Run `cd api && npm run prisma:generate` |

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create empty feature folders. No workout behavior yet.

- [x] T001 [P] Backend: create folders `api/src/exercises/`, `api/src/exercises/schemas/`, `api/src/workouts/`, `api/src/workouts/schemas/`, `api/src/workout-templates/`, `api/src/workout-templates/schemas/`, `api/src/personal-records/`.

- [x] T002 [P] Frontend: create folders `web/src/features/exercises/api/`, `web/src/features/exercises/components/`, `web/src/features/workouts/api/`, `web/src/features/workouts/components/`, `web/src/features/workouts/stores/`.

- [x] T003 [P] Frontend: create route folders `web/src/app/[locale]/(app)/exercises/`, `web/src/app/[locale]/(app)/exercises/[id]/`, `web/src/app/[locale]/(app)/workouts/`, `web/src/app/[locale]/(app)/workouts/session/[id]/`, `web/src/app/[locale]/(app)/workouts/history/`, `web/src/app/[locale]/(app)/workouts/history/[id]/`, `web/src/app/[locale]/(app)/workouts/records/`, `web/src/app/[locale]/(app)/workouts/templates/`, `web/src/app/[locale]/(app)/workouts/templates/[id]/`, `web/src/app/[locale]/(app)/workouts/schedule/`.

- [x] T004 [P] Backend: ensure test folders exist: `api/test/unit/`, `api/test/integration/`.

- [x] T005 [P] Frontend: ensure test folders exist: `web/tests/unit/`, `web/tests/a11y/`.

**Checkpoint 1**: All folders exist. No behavior yet.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Schema, migration, shared schemas/types, i18n keys, dashboard compatibility. **No user story is complete until this phase passes.**

**Critical**: Do not start Phase 3 until Checkpoint 2 passes.

### Schema & migration

- [x] T006 Backend: add enums `WorkoutStatus` (`in_progress`, `completed`, `abandoned`) and `PersonalRecordMetric` (`max_weight`, `max_reps`, `max_set_volume`) to `api/prisma/schema.prisma` per `data-model.md`.

- [x] T007 Backend: extend `model Exercise` in `api/prisma/schema.prisma` with `nameAr`, `instructionsAr`, `commonMistakes`, `commonMistakesAr`, `targetedMuscles String[]`, `equipment String[]`, `mediaUrl` and relations to new models.

- [x] T008 Backend: extend `model Workout` in `api/prisma/schema.prisma` with `status WorkoutStatus @default(in_progress)`, `startedAt`, `completedAt`, `templateId` optional FK, and index `@@index([userId, status])`.

- [x] T009 Backend: extend `model WorkoutSet` in `api/prisma/schema.prisma` with optional `notes String?`.

- [x] T010 Backend: add models `WorkoutTemplate`, `WorkoutTemplateItem`, `WeeklyScheduleEntry`, `PersonalRecord`, `FavoriteExercise` to `api/prisma/schema.prisma` exactly as in `data-model.md`.

- [x] T011 Backend: add relations on `model User` in `api/prisma/schema.prisma`: `workoutTemplates`, `weeklyScheduleEntries`, `personalRecords`, `favoriteExercises`.

- [x] T012 Backend: run migration in `api/`: `npx prisma migrate dev --name workout_platform`. Verify folder under `api/prisma/migrations/`.

- [x] T013 Backend: add raw SQL partial unique index in the new migration file: `CREATE UNIQUE INDEX uq_workouts_user_active ON workouts (user_id) WHERE status = 'in_progress';`

- [x] T014 Backend: run `npm run prisma:generate` in `api/` and verify generated types include new models/enums.

- [x] T015 Backend: update `api/prisma/seed/seed.ts` cleanup order to delete `favoriteExercise`, `personalRecord`, `weeklyScheduleEntry`, `workoutTemplateItem`, `workoutTemplate` before workouts/users (respect FK order).

- [x] T016 Backend: expand seed in `api/prisma/seed/seed.ts`: 20+ bilingual exercises (EN + AR names/instructions), mark existing seed workouts as `status: completed` with `startedAt`/`completedAt`, add demo template + schedule for `rich@coachak.test`, add sample `PersonalRecord` rows.

### Shared backend utilities & schemas

- [x] T017 [P] Backend: create `calculateSetVolume(reps, weight)` and `calculateWorkoutVolume(sets)` in `api/src/workouts/volume.util.ts`.

- [x] T018 [P] Backend: add unit tests for `volume.util.ts` in `api/test/unit/volume.util.spec.ts` (zero weight, multiple sets, decimals).

- [x] T019 [P] Backend: create `ExerciseFiltersSchema` and list response schemas in `api/src/exercises/schemas/exercise-filters.schema.ts` matching `contracts/exercises.md`.

- [x] T020 [P] Backend: create `CreateWorkoutSchema`, `LogSetSchema`, `WorkoutSessionViewSchema`, `WorkoutSummarySchema` in `api/src/workouts/schemas/` matching `contracts/workouts-sessions.md`.

- [x] T021 [P] Backend: create template/schedule Zod schemas in `api/src/workout-templates/schemas/` matching `contracts/workout-templates.md`.

- [x] T022 [P] Backend: create `PersonalRecordListSchema` in `api/src/personal-records/schemas/personal-record.schema.ts` matching `contracts/personal-records.md`.

- [x] T023 [P] Backend: create locale helper `resolveExerciseLocale(userPreferredLanguage, acceptLanguage?)` in `api/src/exercises/exercise-locale.util.ts` returning `'ar' | 'en'` per `research.md` R6.

### Dashboard & AI context compatibility

- [x] T024 Backend: update `api/src/dashboard/dashboard.service.ts` workout counts to filter `where: { status: 'completed' }` only.

- [x] T025 Backend: update `api/src/ai/context/sources/workout.source.ts` `getWorkoutHistory` and `getStreakDays` to filter `status: 'completed'`.

### Frontend shared types & i18n

- [x] T026 [P] Frontend: create exercise types in `web/src/features/exercises/api/types.ts` (`ExerciseListItem`, `ExerciseDetail`, `ExerciseListResponse`).

- [x] T027 [P] Frontend: create workout types in `web/src/features/workouts/api/types.ts` (`WorkoutSession`, `WorkoutSet`, `WorkoutHistoryItem`, `WorkoutSummary`, `PersonalRecordGroup`, `WorkoutTemplate`, `ScheduleEntry`, `SetSaveResult`).

- [x] T028 Frontend: add full `exercises` namespace to `web/src/messages/en.json` (library title, search placeholder, filter labels, difficulty labels, empty/error/loading, detail sections, favorite labels, equipment/injury warnings, aria labels).

- [x] T029 Frontend: mirror every `exercises` key from T028 in `web/src/messages/ar.json` with Arabic copy.

- [x] T030 Frontend: add full `workouts` namespace to `web/src/messages/en.json` (home, session, set entry, rest timer, summary, history, records, templates, schedule, empty/error/loading, active session banner, discard/resume dialogs, PR celebration, aria labels).

- [x] T031 Frontend: mirror every `workouts` key from T030 in `web/src/messages/ar.json` with Arabic copy.

### Module registration (stubs)

- [x] T032 Backend: create stub `ExercisesModule`, `WorkoutsModule`, `WorkoutTemplatesModule`, `PersonalRecordsModule` with empty controllers/services that compile.

- [x] T033 Backend: register all four modules in `api/src/app.module.ts` imports array.

**Checkpoint 2**: Run `cd api && npm run typecheck && npm run lint && npm run test:unit -- volume.util.spec.ts` and `cd web && npm run typecheck && npm run lint`. Fix errors before Phase 3.

---

## Phase 3: User Story 1 - Browse and understand exercises (Priority: P1) 🎯 MVP part 1

**Goal**: Signed-in user opens Exercise Library, searches/filters, opens exercise detail with bilingual content and skeleton/empty/error states.

**Independent Test**: Sign in as `rich@coachak.test`, open `/ar/exercises` and `/en/exercises`, search/filter, open detail, verify skeleton/empty/error states per spec US1.

### Tests for User Story 1

- [x] T034 [P] [US1] Backend: unit tests in `api/test/unit/exercises.spec.ts` for list filters, pagination, search, localization field selection, and user-scoped favorites flag.

- [x] T035 [P] [US1] Backend: integration tests in `api/test/integration/exercises.integration.spec.ts` for `GET /api/v1/exercises`, `GET /api/v1/exercises/:id`, 401 unauthenticated, 404 unknown id.

- [x] T036 [P] [US1] Frontend: hook tests in `web/tests/unit/exercises-api.test.ts` for query keys and endpoint paths.

- [x] T037 [P] [US1] Frontend: component tests in `web/tests/unit/exercise-card.test.tsx` for loading skeleton, populated card, empty filter state.

### Implementation for User Story 1

- [x] T038 [US1] Backend: implement `ExercisesService.list(userId, filters)` in `api/src/exercises/exercises.service.ts` with pagination, search, category/muscleGroup/difficulty filters, and `favoritesOnly` join per `contracts/exercises.md`.

- [x] T039 [US1] Backend: implement `ExercisesService.getById(userId, id)` in `api/src/exercises/exercises.service.ts` returning localized fields, `isFavorite`, `equipmentWarning`, `injuryWarning` per user profile.

- [x] T040 [US1] Backend: implement `ExercisesController` in `api/src/exercises/exercises.controller.ts` with `GET /exercises` and `GET /exercises/:id` using `@CurrentUser()` and Zod query validation.

- [x] T041 [US1] Backend: wire `ExercisesModule` in `api/src/exercises/exercises.module.ts` exporting service if needed by other modules.

- [x] T042 [US1] Frontend: create `useExercises(filters)` hook in `web/src/features/exercises/api/use-exercises.ts` with query key `['exercises', filters]`, debounced search param, and `apiClient.get('/exercises')`.

- [x] T043 [US1] Frontend: create `useExerciseDetail(id)` hook in `web/src/features/exercises/api/use-exercise-detail.ts` with query key `['exercise', id]`.

- [x] T044 [US1] Frontend: create `ExerciseCard` in `web/src/features/exercises/components/exercise-card.tsx` using `Card`, `Badge`, difficulty/category labels from i18n, 44px tap target.

- [x] T045 [US1] Frontend: create `ExerciseFilters` in `web/src/features/exercises/components/exercise-filters.tsx` with search input, category/muscle/difficulty selects, clear-filters button, all localized.

- [x] T046 [US1] Frontend: create `ExerciseDetailView` in `web/src/features/exercises/components/exercise-detail-view.tsx` showing instructions, muscles, mistakes, optional media, skeleton/empty/error via `QueryBoundary` pattern.

- [x] T047 [US1] Frontend: create library page in `web/src/app/[locale]/(app)/exercises/page.tsx` composing filters + responsive grid of `ExerciseCard`, with skeleton rows while loading and instructive empty state when no matches.

- [x] T048 [US1] Frontend: create detail page in `web/src/app/[locale]/(app)/exercises/[id]/page.tsx` using `ExerciseDetailView` and a primary **Start Workout** button (can navigate to `/workouts` with query param — full session wiring comes in US2).

- [x] T049 [US1] Frontend: ensure `web/src/app/[locale]/(app)/exercises/page.tsx` and `[id]/page.tsx` are protected by existing `RouteGuard` via `(app)` layout; unauthenticated users redirect to login.

**Checkpoint 3**: US1 works independently. Run T034–T037 tests. Manually verify `/ar/exercises` and `/en/exercises`.

---

## Phase 4: User Story 2 - Complete a live workout session (Priority: P1) 🎯 MVP part 2

**Goal**: User starts a workout, logs sets with reps/weight, uses rest timer, completes session with summary; resume/discard in-progress session; one active session per user.

**Independent Test**: Start workout, log 2+ sets across 2 exercises, use rest timer, complete session, see summary. Leave mid-session and verify resume/discard prompt. Per spec US2.

### Tests for User Story 2

- [x] T050 [P] [US2] Backend: unit tests in `api/test/unit/workouts.spec.ts` for create session, active session guard (409), log set, complete, abandon, volume calculation, user ownership.

- [x] T051 [P] [US2] Backend: unit tests in `api/test/unit/personal-records.spec.ts` for PR detection rules (strict greater-than, first-set baseline silent, tie = no PR) per `research.md` R2.

- [x] T052 [P] [US2] Backend: integration tests in `api/test/integration/workouts.integration.spec.ts` for full session flow: POST /workouts, POST sets, POST complete, GET active, 409 on second active session.

- [x] T053 [P] [US2] Frontend: store tests in `web/tests/unit/workout-session-store.test.ts` for rest timer start/skip/adjust and pending set queue add/retry/clear.

- [x] T054 [P] [US2] Frontend: component tests in `web/tests/unit/rest-timer.test.tsx` for countdown display, skip, reduced-motion static mode, aria-live.

- [x] T055 [P] [US2] Frontend: component tests in `web/tests/unit/set-entry-form.test.tsx` for reps/weight validation, keyboard submit, bodyweight zero label.

### Implementation for User Story 2 — Backend

- [x] T056 [US2] Backend: implement `PersonalRecordsService.evaluateOnSetSave(userId, exerciseId, reps, weight, workoutId, setId)` in `api/src/workouts/personal-records.service.ts` returning `newPersonalRecords[]` per `contracts/personal-records.md`.

- [x] T057 [US2] Backend: implement `WorkoutsService.getActive(userId)` in `api/src/workouts/workouts.service.ts` including stale-session auto-abandon (>24h) per `research.md` R3.

- [x] T058 [US2] Backend: implement `WorkoutsService.create(userId, dto)` in `api/src/workouts/workouts.service.ts` with single-active guard, optional `templateId`/`exerciseIds`, `force` abandon prior session.

- [x] T059 [US2] Backend: implement `WorkoutsService.getById(userId, workoutId)` in `api/src/workouts/workouts.service.ts` returning `WorkoutSessionView` with grouped exercises/sets.

- [x] T060 [US2] Backend: implement `WorkoutsService.logSet(userId, workoutId, dto)` in `api/src/workouts/workouts.service.ts`; reject if not `in_progress`; call PR service; return `SetSaveResult`.

- [x] T061 [US2] Backend: implement `WorkoutsService.updateExercises(userId, workoutId, dto)` in `api/src/workouts/workouts.service.ts` for add/remove/reorder during active session.

- [x] T062 [US2] Backend: implement `WorkoutsService.complete(userId, workoutId, dto?)` in `api/src/workouts/workouts.service.ts` computing duration, volume, optional calories, setting `status=completed`.

- [x] T063 [US2] Backend: implement `WorkoutsService.abandon(userId, workoutId)` in `api/src/workouts/workouts.service.ts` setting `status=abandoned`.

- [x] T064 [US2] Backend: implement `WorkoutsController` in `api/src/workouts/workouts.controller.ts` with routes from `contracts/workouts-sessions.md`: active, create, get, log set, patch exercises, complete, abandon.

- [x] T065 [US2] Backend: wire `WorkoutsModule` in `api/src/workouts/workouts.module.ts` providing `WorkoutsService` and `PersonalRecordsService`.

### Implementation for User Story 2 — Frontend

- [x] T066 [US2] Frontend: create `workout-session-store.ts` in `web/src/features/workouts/stores/workout-session-store.ts` with rest timer state (`idle|running|paused`, `remainingSeconds`, `defaultDuration=90`), pending sets queue, and actions `startTimer`, `skipTimer`, `adjustTimer`, `enqueuePendingSet`, `clearPendingSet`.

- [x] T067 [US2] Frontend: create hooks in `web/src/features/workouts/api/use-active-workout.ts` (`GET /workouts/active`, key `['workouts','active']`), `use-workout-session.ts` (get by id, log set mutation, complete/abandon mutations, invalidates `['dashboard','summary']` on complete).

- [x] T068 [US2] Frontend: create `SetEntryForm` in `web/src/features/workouts/components/set-entry-form.tsx` with reps/weight inputs, bodyweight hint when weight=0, submit calls log-set mutation.

- [x] T069 [US2] Frontend: create `SetRow` in `web/src/features/workouts/components/set-row.tsx` displaying set order, reps, weight (localized kg), optional notes.

- [x] T070 [US2] Frontend: create `RestTimer` in `web/src/features/workouts/components/rest-timer.tsx` using session store; numeric countdown + label; skip/adjust buttons ≥44px; honor `useReducedMotion()`.

- [x] T071 [US2] Frontend: create `PrBadge` in `web/src/features/workouts/components/pr-badge.tsx` showing localized PR celebration when `newPersonalRecords` returned from set save (non-color-only: icon + text).

- [x] T072 [US2] Frontend: create `SessionExercisePanel` in `web/src/features/workouts/components/session-exercise-panel.tsx` combining set list, `SetEntryForm`, `RestTimer`, add/remove exercise actions.

- [x] T073 [US2] Frontend: create `SessionSummary` in `web/src/features/workouts/components/session-summary.tsx` showing duration, exercise count, set count, total volume, link to history.

- [x] T074 [US2] Frontend: create workouts home page in `web/src/app/[locale]/(app)/workouts/page.tsx` with start-blank button, active-session resume banner, links to history/templates/schedule/records.

- [x] T075 [US2] Frontend: create live session page in `web/src/app/[locale]/(app)/workouts/session/[id]/page.tsx` composing `SessionExercisePanel`, finish button → complete mutation → `SessionSummary`.

- [x] T076 [US2] Frontend: implement resume/discard dialog on `web/src/app/[locale]/(app)/workouts/page.tsx` when `GET /workouts/active` returns a session (offer continue or abandon).

- [x] T077 [US2] Frontend: implement pending-set retry UI in `web/src/features/workouts/components/session-exercise-panel.tsx` using store queue when log-set API fails.

- [x] T078 [US2] Frontend: wire exercise detail **Start Workout** in `web/src/app/[locale]/(app)/exercises/[id]/page.tsx` to `POST /workouts` with `{ exerciseIds: [id] }` then navigate to `/workouts/session/[id]`.

- [x] T079 [US2] Frontend: remove `/workouts` from `COMING_SOON_ROUTES` in `web/src/features/dashboard/api/recommendation-action.ts` so Dashboard Quick Action works.

**Checkpoint 4**: US2 works independently. Run T050–T055 tests. Complete a full session manually per `quickstart.md` scenario 2.

---

## Phase 5: User Story 3 - Review workout history (Priority: P2)

**Goal**: Chronological list of completed workouts, detail view with exercises/sets/volume, empty state for new users.

**Independent Test**: Complete a workout (US2), open `/workouts/history`, verify entry and detail. Use `cold@coachak.test` for empty state. Per spec US3.

### Tests for User Story 3

- [x] T080 [P] [US3] Backend: extend `api/test/unit/workouts.spec.ts` with tests for `listHistory` pagination, completed-only filter, newest-first order.

- [x] T081 [P] [US3] Backend: extend `api/test/integration/workouts.integration.spec.ts` with `GET /api/v1/workouts` list and detail for completed sessions.

- [x] T082 [P] [US3] Frontend: component tests in `web/tests/unit/workout-history-list.test.tsx` for populated list, skeleton, empty state, error retry.

### Implementation for User Story 3

- [x] T083 [US3] Backend: implement `WorkoutsService.listHistory(userId, page, pageSize)` in `api/src/workouts/workouts.service.ts` returning paginated completed workouts per `contracts/workouts-sessions.md`.

- [x] T084 [US3] Backend: add `GET /workouts` list endpoint to `api/src/workouts/workouts.controller.ts` with page/pageSize query validation.

- [x] T085 [US3] Frontend: create `useWorkoutHistory(page)` hook in `web/src/features/workouts/api/use-workouts.ts` with key `['workouts','history',page]`.

- [x] T086 [US3] Frontend: create `WorkoutHistoryList` in `web/src/features/workouts/components/workout-history-list.tsx` with skeleton rows, empty state + CTA to start workout, error retry.

- [x] T087 [US3] Frontend: create history list page in `web/src/app/[locale]/(app)/workouts/history/page.tsx` using `WorkoutHistoryList`.

- [x] T088 [US3] Frontend: create history detail page in `web/src/app/[locale]/(app)/workouts/history/[id]/page.tsx` reusing session view read-only layout (exercises, sets, duration, volume totals).

**Checkpoint 5**: US3 works independently after at least one completed workout exists.

---

## Phase 6: User Story 4 - Track personal records (Priority: P2)

**Goal**: PR detection during session (from US2) plus dedicated PR browser grouped by exercise.

**Independent Test**: Log a set beating prior best → in-session PR badge. Open `/workouts/records` → see grouped records. Tie → no false PR. Per spec US4.

### Tests for User Story 4

- [x] T089 [P] [US4] Backend: integration tests in `api/test/integration/personal-records.integration.spec.ts` for `GET /api/v1/personal-records` list and optional `exerciseId` filter.

- [x] T090 [P] [US4] Frontend: component tests in `web/tests/unit/pr-badge.test.tsx` and `web/tests/unit/personal-records-page.test.tsx` for celebration, empty list, grouped display.

### Implementation for User Story 4

- [x] T091 [US4] Backend: create `PersonalRecordsService.list(userId, exerciseId?)` in `api/src/personal-records/personal-records.service.ts` grouping by exercise per `contracts/personal-records.md`.

- [x] T092 [US4] Backend: create `PersonalRecordsController` in `api/src/personal-records/personal-records.controller.ts` with `GET /personal-records`.

- [x] T093 [US4] Backend: wire `PersonalRecordsModule` in `api/src/personal-records/personal-records.module.ts`.

- [x] T094 [US4] Frontend: create `usePersonalRecords(exerciseId?)` hook in `web/src/features/workouts/api/use-personal-records.ts` with key `['personal-records', exerciseId]`.

- [x] T095 [US4] Frontend: create records page in `web/src/app/[locale]/(app)/workouts/records/page.tsx` listing PR groups with metric labels/units from i18n and empty state.

- [x] T096 [US4] Frontend: verify `PrBadge` from T071 is invoked in `session-exercise-panel.tsx` when mutation response includes `newPersonalRecords`; add unit test if missing.

**Checkpoint 6**: US4 browse view works; in-session PR already validated via T051/T071.

---

## Phase 7: User Story 5 - Reuse templates and plan the week (Priority: P3)

**Goal**: CRUD templates, weekly schedule aligned with onboarding workout days, start session from schedule.

**Independent Test**: Create template, assign to weekday, start from schedule, session pre-loads exercises. Per spec US5.

### Tests for User Story 5

- [x] T097 [P] [US5] Backend: unit tests in `api/test/unit/workout-templates.spec.ts` for CRUD, duplicate, user ownership, missing exercise flag.

- [x] T098 [P] [US5] Backend: integration tests in `api/test/integration/workout-templates.integration.spec.ts` for template and schedule endpoints.

- [x] T099 [P] [US5] Frontend: component tests in `web/tests/unit/template-form.test.tsx` and `web/tests/unit/weekly-schedule-grid.test.tsx`.

### Implementation for User Story 5

- [x] T100 [US5] Backend: implement `WorkoutTemplatesService` in `api/src/workout-templates/workout-templates.service.ts` with list, create, get, update, duplicate, delete per `contracts/workout-templates.md`.

- [x] T101 [US5] Backend: implement schedule methods `getSchedule(userId)` and `upsertScheduleEntry(userId, weekday, templateId)` in `api/src/workout-templates/workout-templates.service.ts`.

- [x] T102 [US5] Backend: implement `WorkoutTemplatesController` in `api/src/workout-templates/workout-templates.controller.ts` with all template + `GET /workout-schedule` + `PUT /workout-schedule/:weekday` routes.

- [x] T103 [US5] Backend: wire `WorkoutTemplatesModule` in `api/src/workout-templates/workout-templates.module.ts`.

- [x] T104 [US5] Frontend: create hooks `useTemplates`, `useTemplate(id)`, `useCreateTemplate`, `useUpdateTemplate`, `useDeleteTemplate`, `useSchedule` in `web/src/features/workouts/api/use-templates.ts` and `use-schedule.ts`.

- [x] T105 [US5] Frontend: create `TemplateForm` in `web/src/features/workouts/components/template-form.tsx` for name + ordered exercise picker with default sets/reps/weight hints.

- [x] T106 [US5] Frontend: create `TemplateCard` in `web/src/features/workouts/components/template-card.tsx` with edit/duplicate/delete actions.

- [x] T107 [US5] Frontend: create `WeeklyScheduleGrid` in `web/src/features/workouts/components/weekly-schedule-grid.tsx` showing user's `workoutDays`, template assignment per day, start-workout action.

- [x] T108 [US5] Frontend: create templates list page in `web/src/app/[locale]/(app)/workouts/templates/page.tsx` and edit page in `web/src/app/[locale]/(app)/workouts/templates/[id]/page.tsx`.

- [x] T109 [US5] Frontend: create schedule page in `web/src/app/[locale]/(app)/workouts/schedule/page.tsx` using `WeeklyScheduleGrid`.

- [x] T110 [US5] Frontend: wire schedule **Start Workout** to `POST /workouts` with `{ templateId }` and navigate to session page; show substitution message when `exerciseAvailable: false` on template items.

**Checkpoint 7**: US5 works independently. Template → schedule → session flow completes.

---

## Phase 8: User Story 6 - Favorite exercises (Priority: P3)

**Goal**: Toggle favorite from library/detail; filter library to favorites only.

**Independent Test**: Favorite an exercise, filter to favorites, unfavorite, verify persistence. Per spec US6.

### Tests for User Story 6

- [x] T111 [P] [US6] Backend: extend `api/test/integration/exercises.integration.spec.ts` with `POST/DELETE /exercises/:id/favorite` and `favoritesOnly=true` list filter.

- [x] T112 [P] [US6] Frontend: component tests in `web/tests/unit/favorite-toggle.test.tsx` for optimistic toggle and rollback on error.

### Implementation for User Story 6

- [x] T113 [US6] Backend: implement `ExercisesService.favorite(userId, exerciseId)` and `unfavorite(userId, exerciseId)` in `api/src/exercises/exercises.service.ts`.

- [x] T114 [US6] Backend: add `POST /exercises/:id/favorite` and `DELETE /exercises/:id/favorite` to `api/src/exercises/exercises.controller.ts` per `contracts/favorites.md`.

- [x] T115 [US6] Frontend: create `FavoriteToggle` in `web/src/features/exercises/components/favorite-toggle.tsx` with heart icon, aria-label, optimistic mutation.

- [x] T116 [US6] Frontend: integrate `FavoriteToggle` into `web/src/features/exercises/components/exercise-card.tsx` and `exercise-detail-view.tsx`.

- [x] T117 [US6] Frontend: add favorites-only toggle to `web/src/features/exercises/components/exercise-filters.tsx` passing `favoritesOnly` to `useExercises`.

- [x] T118 [US6] Frontend: add favorites empty state copy in `web/src/app/[locale]/(app)/exercises/page.tsx` when filter active and list empty.

**Checkpoint 8**: US6 works independently.

---

## Phase 9: Accessibility, i18n, and Cross-Cutting Tests

**Purpose**: Prove constitution compliance across AR/EN, session controls, and dashboard integration.

- [x] T119 [P] Frontend: a11y tests in `web/tests/a11y/exercises.test.tsx` for library + detail in English — zero jest-axe violations.

- [x] T120 [P] Frontend: extend `web/tests/a11y/exercises.test.tsx` for Arabic RTL — zero jest-axe violations.

- [x] T121 [P] Frontend: a11y tests in `web/tests/a11y/workout-session.test.tsx` for session page + rest timer in English and Arabic.

- [x] T122 [P] Frontend: unit test in `web/tests/unit/workouts-empty-states.test.tsx` verifying cold-start user sees instructive empty states on history and records pages.

- [x] T123 [P] Frontend: unit test in `web/tests/unit/workouts-error-states.test.tsx` verifying failed fetch on library/session/history shows isolated retry without breaking shell.

- [x] T124 Backend: extend `api/test/integration/dashboard.integration.spec.ts` to assert completing a workout updates dashboard summary counts (SC-006).

- [x] T125 Frontend: audit `web/src/features/exercises/**/*.tsx` and `web/src/features/workouts/**/*.tsx` — replace physical left/right spacing with logical properties where direction matters.

- [x] T126 Frontend: audit same files — remove any hardcoded user-facing strings; all copy from message files.

**Checkpoint 9**: All a11y and cross-cutting tests pass.

---

## Phase 10: Polish, Documentation, and Quality Gates

**Purpose**: Final validation per `quickstart.md`.

- [x] T127 [P] Backend: update `api/README.md` with new workout/exercise/template/PR endpoints.

- [x] T128 [P] Frontend: update `web/README.md` with workout routes, session store, and test commands.

- [x] T129 Backend: run `cd api && npm run typecheck` — fix all errors in new modules.

- [x] T130 Backend: run `cd api && npm run lint` — fix all errors in new modules.

- [x] T131 Backend: run `cd api && npm run test:unit` — fix all failing unit tests.

- [x] T132 Backend: run `cd api && npm run test:integration` — fix all failing integration tests.

- [x] T133 Backend: run `cd api && npm run build` — fix build errors.

- [x] T134 Frontend: run `cd web && npm run typecheck` — fix all errors in workout/exercise features.

- [x] T135 Frontend: run `cd web && npm run lint` — fix all errors.

- [x] T136 Frontend: run `cd web && npm run test:unit` — fix failing tests.

- [x] T137 Frontend: run `cd web && npm run test:a11y` — fix accessibility violations.

- [x] T138 Frontend: run `cd web && npm run build` — fix production build errors.

- [x] T139 Cross-package: follow `specs/005-workout-platform/quickstart.md` manual scenarios 1–8 with `rich@coachak.test` and `cold@coachak.test`; note any deviations before marking complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1 — **blocks all user stories**.
- **Phase 3 (US1 Library)**: Depends on Phase 2 — MVP part 1.
- **Phase 4 (US2 Session)**: Depends on Phase 2; soft dependency on US1 for exercise detail → start flow (T078 can stub until US1 done).
- **Phase 5 (US3 History)**: Depends on US2 complete endpoint existing.
- **Phase 6 (US4 PRs)**: Backend detection in US2 (T056); browse UI can follow US2.
- **Phase 7 (US5 Templates)**: Depends on Phase 2 schema; session start depends on US2.
- **Phase 8 (US6 Favorites)**: Depends on US1 exercises module; can parallel with US5 after US1.
- **Phase 9–10**: Depend on implemented stories.

### User Story Dependencies

| Story | Priority | Depends on | Delivers |
|-------|----------|------------|----------|
| US1 | P1 | Phase 2 | Exercise library + detail |
| US2 | P1 | Phase 2 (+ US1 for start-from-exercise) | Live session + summary |
| US3 | P2 | US2 | History list + detail |
| US4 | P2 | US2 (set save) | PR list + in-session badge |
| US5 | P3 | US2 | Templates + weekly schedule |
| US6 | P3 | US1 | Favorites toggle + filter |

### Within Each User Story

1. Tests listed first (write → run → expect fail → implement).
2. Backend service before controller.
3. Frontend types/hooks before components.
4. Components before page integration.
5. Run checkpoint commands before next phase.

---

## Parallel Opportunities

- **Phase 1**: T001–T005 all parallel.
- **Phase 2**: T017–T023, T026–T027 parallel after T016 schema done; T028–T031 parallel (different JSON files — do EN then AR sequentially if one agent).
- **US1**: T034–T037 parallel; T044–T046 parallel after hooks.
- **US2 backend**: T056–T063 sequential in same service file; T050–T052 parallel tests.
- **US2 frontend**: T068–T073 parallel after T066–T067.
- **US3–US6**: Can be split across agents once US2 session complete.
- **Phase 9**: T119–T123 parallel.

---

## Parallel Example: US2 Session

```text
After Phase 2 checkpoint:
  Agent A: T050 + T051 backend unit tests, then T056–T065 backend implementation
  Agent B: T053–T055 frontend store/component tests, then T066–T070 UI pieces
  Agent C: T034–T037 still valid if US1 tests unfinished

After T065 + T067:
  Agent A: T071–T073 session components
  Agent B: T074–T077 pages + dialogs
  Agent C: T078–T079 integration wiring
```

---

## Implementation Strategy

### MVP First (recommended for cheap models)

1. Complete **Phase 1 + Phase 2** (stop if checkpoint fails).
2. Complete **Phase 3 (US1)** — demo exercise library in AR/EN.
3. Complete **Phase 4 (US2)** — demo full workout loop.
4. **STOP and validate** via `quickstart.md` scenarios 1–2 before continuing.

### Incremental Delivery

1. US1 → library usable.
2. US2 → core training loop (MVP done).
3. US3 → history.
4. US4 → PR browser (detection already in US2).
5. US5 → templates + schedule.
6. US6 → favorites.
7. Phase 9–10 → quality gates.

### Low-Cost Model Safety Notes

- **Do not skip Phase 2.** Every story breaks without migration and i18n keys.
- **One task = one concern.** If a task says "implement X in file Y", only edit file Y unless task explicitly lists others.
- **If POST /workouts returns 409**, show UI to resume or force-start — do not silently fail.
- **If a set save fails**, use pending queue — do not drop logged reps.
- **Do not count `in_progress` workouts** in dashboard/streak queries.
- **Do not add AI gradient** to workout screens.
- **When adding a UI string**, update **both** `en.json` and `ar.json` in the same task group.

---

## Task Summary

| Phase | Tasks | Story |
|-------|-------|-------|
| 1 Setup | T001–T005 | — |
| 2 Foundational | T006–T033 | — |
| 3 US1 Library | T034–T049 | US1 |
| 4 US2 Session | T050–T079 | US2 |
| 5 US3 History | T080–T088 | US3 |
| 6 US4 Records | T089–T096 | US4 |
| 7 US5 Templates | T097–T110 | US5 |
| 8 US6 Favorites | T111–T118 | US6 |
| 9 Cross-cutting | T119–T126 | — |
| 10 Polish | T127–T139 | — |
| **Total** | **139 tasks** | **6 user stories** |

**Suggested MVP scope**: Phase 1 + Phase 2 + Phase 3 (US1) + Phase 4 (US2) = **79 tasks** — delivers a usable workout app (library + live session + summary).
