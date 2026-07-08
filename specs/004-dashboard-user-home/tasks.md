---
description: "Task list for Dashboard & User Home (Milestone 4)"
---

# Tasks: Dashboard & User Home (Milestone 4)

**Input**: Design documents from `/specs/004-dashboard-user-home/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included. This milestone is UI-heavy and data-aggregation-heavy; the spec requires skeleton/empty/error states, user-owned data isolation, AI-outage resilience, bilingual RTL/LTR correctness, and zero accessibility violations. These are not safely verifiable without automated tests.

---

## HOW TO USE THIS FILE (read first — written for composer 2.5 fast / low-cost models)

Follow these rules for **every** task:

1. **Work top to bottom.** Complete tasks in ID order unless tasks are marked `[P]` and clearly edit different files. Do not start a user-story phase until Phase 1 and Phase 2 checkpoints pass.
2. **Two packages already exist. Do not recreate them.** Backend paths are under `api/`; frontend paths are under `web/`. Never put backend code in `web/` or frontend code in `api/`.
3. **This milestone is a dashboard/read surface.** Do not create workout editors, meal loggers, push notifications, or admin dashboards. Quick Actions may link to existing routes or show a coming-soon state.
4. **No frontend AI prompts and no direct model calls.** Today's Plan uses `GET /ai/daily-plan`; Coach Recommendation uses `POST /ai/recommendations`. The new `GET /dashboard/summary` endpoint must be DB-only and fast.
5. **Only signed-in user's data.** Every backend query must filter by `CurrentUser().id`. Never accept `userId` from request body or query string for dashboard/notification reads.
6. **Use existing primitives.** Frontend UI must reuse `Card`, `Progress`, `Skeleton`, `Button`, `Badge`, `Drawer`, `Avatar`, and `QueryBoundary` from `web/src/components/ui/`. Do not invent new base UI systems.
7. **No hardcoded UI strings.** Every label, title, empty state, aria-label, toast, and fallback must be added to both `web/src/messages/en.json` and `web/src/messages/ar.json`.
8. **Arabic-first and accessible.** Use logical CSS (`start`, `end`, `ps`, `pe`) where applicable, visible focus states, 44px targets, aria-labels for icon-only buttons and progress bars, and no color-only status.
9. **AI gradient only in the AI widget.** The `#2563EB → #06B6D4` AI gradient belongs only in `ai-recommendation-widget.tsx`; do not use it in progress/stat widgets.
10. **Keep widgets independent.** Each widget must have its own loading, empty, and error state so one failed query or empty metric does not blank the whole page.
11. **Package manager is `npm`.** Do not invent dependency versions; install with `npm install <pkg>` and let the lockfile pin the version.
12. **After each backend task group**, run `cd api && npm run typecheck && npm run lint`. After each frontend task group, run `cd web && npm run typecheck && npm run lint`.
13. **When a task references a contract**, open the matching file in `specs/004-dashboard-user-home/contracts/` and match its response shape exactly.
14. **Task format**: `- [x] T### [P?] [US?] Description with exact file path`. `[P]` means safe to parallelize; `[US#]` maps to the user story.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install the one missing approved dependency and create empty feature folders. No dashboard behavior yet.

- [x] T001 Frontend: install chart dependency by running `npm install recharts` in `web/`; verify `recharts` appears in `web/package.json`.

- [x] T002 [P] Backend: create empty dashboard module folders `api/src/dashboard/`, `api/src/dashboard/schemas/`, and test placeholders under `api/test/unit/` and `api/test/integration/` if missing.

- [x] T003 [P] Backend: create empty notifications module folders `api/src/notifications/` and `api/src/notifications/dto/`.

- [x] T004 [P] Frontend: create feature folders `web/src/features/dashboard/api/` and `web/src/features/dashboard/components/`.

- [x] T005 [P] Frontend: create test folders/files if missing for dashboard work: `web/tests/unit/` and `web/tests/a11y/`.

**Checkpoint 1**: Folder skeleton exists and `web/package.json` includes `recharts`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared schema, contracts, types, and utilities used by multiple stories. No story page is complete until this phase passes.

**Critical**: No user-story implementation may begin until this phase is complete.

- [x] T006 Backend: add `notifications Notification[]` relation to `model User` and add the `model Notification` from `specs/004-dashboard-user-home/data-model.md` to `api/prisma/schema.prisma`.

- [x] T007 Backend: generate the Prisma migration for notifications by running `npm run prisma:migrate -- --name add_notifications` in `api/`; verify a new migration folder exists under `api/prisma/migrations/`.

- [x] T008 Backend: run `npm run prisma:generate` in `api/` and verify generated Prisma types include `notification`.

- [x] T009 Backend: update seed cleanup in `api/prisma/seed/seed.ts` to call `prisma.notification.deleteMany()` before deleting users.

- [x] T010 Backend: seed at least three notifications for `richUser` in `api/prisma/seed/seed.ts`, including at least one unread notification (`readAt: null`) and one already-read notification (`readAt: new Date(...)`).

- [x] T011 [P] Backend: create `DashboardSummarySchema`, `MetricProgressSchema`, and exported `DashboardSummary` type in `api/src/dashboard/schemas/dashboard-summary.schema.ts` matching `contracts/dashboard-summary.md`.

- [x] T012 [P] Backend: create `NotificationTypeSchema`, `NotificationItemSchema`, `NotificationsListSchema`, and exported DTO types in `api/src/notifications/dto/notification.dto.ts` matching `contracts/notifications.md`.

- [x] T013 [P] Backend: create pure date helpers in `api/src/dashboard/date-range.util.ts` with `getTodayRange(now = new Date())` and `getWeekRange(now = new Date())`; use app timezone default and Saturday week start per `research.md`.

- [x] T014 [P] Backend: create pure target helpers in `api/src/dashboard/targets.util.ts`: `calculateCalorieTarget(user)`, `calculateProteinTarget(user)`, `calculateHydrationTarget(user, hydrationHabit)`, and `calculateWeeklyWorkoutTarget(user)`.

- [x] T015 [P] Frontend: create dashboard API/domain types in `web/src/features/dashboard/api/types.ts` for `MetricProgress`, `DashboardSummary`, `DailyPlan`, `DashboardRecommendation`, `NotificationItem`, and `NotificationsResponse`.

- [x] T016 Frontend: expand `web/src/messages/en.json` under `dashboard` with all Milestone 4 keys: greeting parts, widget titles/descriptions, loading labels, empty states, error retry labels, quick actions, coming-soon text, AI recommendation text, notification labels, units, and aria labels.

- [x] T017 Frontend: mirror every key from T016 in Arabic in `web/src/messages/ar.json`; keep key structure identical to English.

- [x] T018 Backend: register future modules in `api/src/app.module.ts` by importing `DashboardModule` and `NotificationsModule`, but leave the build passing after their module files are created in later tasks.

**Checkpoint 2**: Run `cd api && npm run typecheck && npm run lint` and `cd web && npm run typecheck && npm run lint`. Fix any errors before starting user stories.

---

## Phase 3: User Story 1 - See today's plan and progress at a glance (Priority: P1) MVP

**Goal**: A signed-in, onboarded user opens `/dashboard` and sees a greeting, Today's Plan summary, calories, protein, workout progress, recovery, and independent loading/empty/error states.

**Independent Test**: Sign in as `rich@coachak.test / CoachakDemo123!`, open `/ar/dashboard` and `/en/dashboard`, and verify real seeded data appears with skeletons while loading and empty states for `cold@coachak.test`.

### Tests for User Story 1

- [x] T019 [P] [US1] Backend: add unit tests for target helpers in `api/test/unit/targets.spec.ts`, covering muscle gain, fat loss, missing profile data, hydration habit target, and weekly workout-day default.

- [x] T020 [P] [US1] Backend: add unit tests for date-range helpers in `api/test/unit/dashboard-date-range.spec.ts`, covering today range and Saturday-start week range.

- [x] T021 [P] [US1] Backend: add service unit tests in `api/test/unit/dashboard-summary.spec.ts` for populated data, empty data, user-owned filtering, and schema-safe output.

- [x] T022 [P] [US1] Backend: add integration tests in `api/test/integration/dashboard.integration.spec.ts` for `GET /api/v1/dashboard/summary`: unauthenticated 401, populated seeded user 200, cold-start user 200 with `known: false`, and no cross-user data leakage.

- [x] T023 [P] [US1] Frontend: add unit tests for dashboard hooks in `web/tests/unit/dashboard-api.test.ts` using mocked `apiClient` to verify query keys and endpoint paths for summary and daily plan.

- [x] T024 [P] [US1] Frontend: add widget state tests in `web/tests/unit/dashboard-stat-widget.test.tsx` for loading skeleton, empty state, retryable error, and populated metric display.

### Implementation for User Story 1

- [x] T025 [US1] Backend: create `DashboardModule` in `api/src/dashboard/dashboard.module.ts` with `DashboardController` and `DashboardService` providers.

- [x] T026 [US1] Backend: create `DashboardController` in `api/src/dashboard/dashboard.controller.ts` with authenticated `GET /dashboard/summary` returning `{ success: true, data }`.

- [x] T027 [US1] Backend: create `DashboardService` skeleton in `api/src/dashboard/dashboard.service.ts` injecting `PrismaService` and exposing `getSummary(userId: string)`.

- [x] T028 [US1] Backend: implement user lookup and onboarding guard data in `api/src/dashboard/dashboard.service.ts`; fetch `User` by authenticated `userId` only and include profile fields needed by `targets.util.ts`.

- [x] T029 [US1] Backend: implement calories/protein aggregation in `api/src/dashboard/dashboard.service.ts` by summing today's `NutritionLog.calories` and `NutritionLog.protein` for the authenticated user.

- [x] T030 [US1] Backend: implement workout progress aggregation in `api/src/dashboard/dashboard.service.ts` by counting today's and current-week `Workout` rows for the authenticated user.

- [x] T031 [US1] Backend: implement recovery summary in `api/src/dashboard/dashboard.service.ts` by reusing the same latest-score/trend rules as `api/src/ai/context/sources/recovery.source.ts`.

- [x] T032 [US1] Backend: implement streak summary in `api/src/dashboard/dashboard.service.ts` by reusing or matching `getStreakDays` behavior from `api/src/ai/context/sources/workout.source.ts`.

- [x] T033 [US1] Backend: validate the assembled summary with `DashboardSummarySchema` in `api/src/dashboard/dashboard.service.ts` before returning it.

- [x] T034 [US1] Frontend: create `useDashboardSummary` hook in `web/src/features/dashboard/api/use-dashboard-summary.ts` calling `GET /dashboard/summary` with query key `['dashboard', 'summary']`, `refetchOnWindowFocus: true`, and the shared `apiClient`.

- [x] T035 [US1] Frontend: create `useDailyPlan` hook in `web/src/features/dashboard/api/use-daily-plan.ts` calling `GET /ai/daily-plan` with query key `['dashboard', 'daily-plan', date]`.

- [x] T036 [US1] Frontend: create shared `StatWidget` component in `web/src/features/dashboard/components/stat-widget.tsx` using `Card`, `Skeleton`, `Button`, and `Progress`; props must include title, description, icon, metric, empty title/description, error, retry, and aria label.

- [x] T037 [US1] Frontend: create `GreetingHeader` in `web/src/features/dashboard/components/greeting-header.tsx` using `useTranslations('dashboard')`, session user name fallback, and `greeting.partOfDay`.

- [x] T038 [US1] Frontend: create `CaloriesWidget` in `web/src/features/dashboard/components/calories-widget.tsx` using `StatWidget`, `Flame` icon, localized `kcal`, and progress based on `calories.current / calories.target`.

- [x] T039 [US1] Frontend: create `ProteinWidget` in `web/src/features/dashboard/components/protein-widget.tsx` using `StatWidget`, `Beef` or `Drumstick` icon, localized grams, and non-color-only progress text.

- [x] T040 [US1] Frontend: create `WorkoutProgressWidget` in `web/src/features/dashboard/components/workout-progress-widget.tsx` showing completed today and this week from `summary.workouts`.

- [x] T041 [US1] Frontend: create `RecoveryWidget` in `web/src/features/dashboard/components/recovery-widget.tsx` showing score, trend label/icon (`TrendingUp`, `TrendingDown`, `Minus`), and empty state when `known` is false.

- [x] T042 [US1] Frontend: create `TodaysPlanWidget` in `web/src/features/dashboard/components/todays-plan-widget.tsx` using `useDailyPlan`, listing workout focus, meals count/summary, hydration target, recovery note, and tasks.

- [x] T043 [US1] Frontend: replace the placeholder dashboard in `web/src/app/[locale]/(app)/dashboard/page.tsx` with the responsive grid layout composing `GreetingHeader`, `TodaysPlanWidget`, `CaloriesWidget`, `ProteinWidget`, `WorkoutProgressWidget`, and `RecoveryWidget`.

- [x] T044 [US1] Frontend: add onboarding-completion redirect in `web/src/app/[locale]/(app)/dashboard/page.tsx`; if `useSessionStore().user?.onboardingCompleted === false`, route to `/onboarding`.

- [x] T045 [US1] Frontend: ensure `web/src/app/[locale]/(app)/dashboard/page.tsx` uses responsive design-system classes only: 1 column mobile, 2 columns tablet, 3/4-column layout on desktop, no custom colors.

**Checkpoint 3**: US1 works independently. Run backend unit/integration tests for dashboard summary and frontend unit tests for dashboard widgets/hooks. Manually verify `/ar/dashboard` and `/en/dashboard`.

---

## Phase 4: User Story 2 - Act quickly from the home screen (Priority: P1)

**Goal**: The user can start common daily actions from the Dashboard: start workout, log meal, log water, and view plan. Unimplemented destination features show a clear coming-soon state.

**Independent Test**: From `/dashboard`, activate each Quick Action by mouse and keyboard. Every action is focusable, 44px minimum, and either navigates or shows coming-soon feedback.

### Tests for User Story 2

- [x] T046 [P] [US2] Frontend: add unit tests in `web/tests/unit/dashboard-quick-actions.test.tsx` verifying four actions render, have accessible names, are keyboard-focusable, and call router/toast behavior as expected.

### Implementation for User Story 2

- [x] T047 [US2] Frontend: create `QuickActions` component in `web/src/features/dashboard/components/quick-actions.tsx` with actions for start workout, log meal, log water, and view plan using Lucide icons and `Button`.

- [x] T048 [US2] Frontend: implement route/action mapping in `web/src/features/dashboard/components/quick-actions.tsx`: `/workouts` for start workout, `/nutrition` for log meal, `/nutrition` or coming-soon for log water, and no dead end for view plan.

- [x] T049 [US2] Frontend: add localized coming-soon toast or inline feedback in `web/src/features/dashboard/components/quick-actions.tsx` for routes/features not yet implemented.

- [x] T050 [US2] Frontend: integrate `QuickActions` into `web/src/app/[locale]/(app)/dashboard/page.tsx` near the top of the Dashboard so core actions are one click/tap away.

**Checkpoint 4**: US2 works independently with keyboard and mouse and does not depend on AI or notifications.

---

## Phase 5: User Story 3 - Get a personalized recommendation from Coach (Priority: P2)

**Goal**: Show one personalized AI Coach recommendation with recommendation text, reason, suggested action, refresh behavior, and graceful fallback if AI is slow or unavailable.

**Independent Test**: Open the Dashboard and confirm the AI widget loads independently. Stop or break the AI/API call and verify only this widget falls back while non-AI widgets continue working.

### Tests for User Story 3

- [x] T051 [P] [US3] Frontend: add hook tests in `web/tests/unit/dashboard-recommendation-api.test.ts` verifying `useDashboardRecommendation` calls `POST /ai/recommendations` with a dashboard-appropriate type/situation and query key `['dashboard', 'recommendation']`.

- [x] T052 [P] [US3] Frontend: add component tests in `web/tests/unit/ai-recommendation-widget.test.tsx` verifying loading, success, fallback error, cold-start empty copy, refresh button, and suggested-action click.

### Implementation for User Story 3

- [x] T053 [US3] Frontend: create `useDashboardRecommendation` hook in `web/src/features/dashboard/api/use-dashboard-recommendation.ts` using `apiClient.post('/ai/recommendations', { type, situation })` and independent query state.

- [x] T054 [US3] Frontend: create `recommendation-action.ts` helper in `web/src/features/dashboard/api/recommendation-action.ts` mapping suggested actions/text to safe app destinations (`/workouts`, `/nutrition`, `/ai-coach`, `/dashboard`) or coming-soon fallback.

- [x] T055 [US3] Frontend: create `AiRecommendationWidget` in `web/src/features/dashboard/components/ai-recommendation-widget.tsx` with the reserved AI gradient, `Sparkles` icon, recommendation, reason, suggested action button, and refresh button.

- [x] T056 [US3] Frontend: implement AI loading and fallback states in `web/src/features/dashboard/components/ai-recommendation-widget.tsx` so AI failure never throws and never blocks the rest of the Dashboard.

- [x] T057 [US3] Frontend: integrate `AiRecommendationWidget` into `web/src/app/[locale]/(app)/dashboard/page.tsx` in a prominent but not blocking position.

**Checkpoint 5**: US3 works independently. AI widget can fail without breaking US1/US2 widgets.

---

## Phase 6: User Story 4 - Track motivation: weekly goal and streak (Priority: P2)

**Goal**: Show weekly training goal progress and current active-day streak, including encouraging zero states.

**Independent Test**: Use `rich@coachak.test` to verify a non-zero streak and weekly progress. Use `cold@coachak.test` to verify the zero/first-day empty state.

### Tests for User Story 4

- [x] T058 [P] [US4] Frontend: add component tests in `web/tests/unit/weekly-goal-widget.test.tsx` for populated, zero, missing target, and localized progress labels.

- [x] T059 [P] [US4] Frontend: add component tests in `web/tests/unit/streak-widget.test.tsx` for populated streak and first-day empty/encouraging state.

### Implementation for User Story 4

- [x] T060 [US4] Frontend: create `WeeklyGoalWidget` in `web/src/features/dashboard/components/weekly-goal-widget.tsx` using `summary.weeklyGoal`, `Target` icon, `Progress`, localized day units, and non-color-only status text.

- [x] T061 [US4] Frontend: create `StreakWidget` in `web/src/features/dashboard/components/streak-widget.tsx` using `summary.streak`, `Zap` icon, localized day-count text, and encouraging zero state.

- [x] T062 [US4] Frontend: integrate `WeeklyGoalWidget` and `StreakWidget` into `web/src/app/[locale]/(app)/dashboard/page.tsx` without changing US1/US2 behavior.

**Checkpoint 6**: US4 works independently using data already returned by `GET /dashboard/summary`.

---

## Phase 7: User Story 5 - Stay informed via the Notifications Center (Priority: P3)

**Goal**: Add in-app notifications list, unread indicator, mark-read behavior, mark-all-read behavior, and empty state.

**Independent Test**: Seed unread notifications, open Dashboard, see unread indicator, open center, mark one/all read, and verify unread count updates. Use cold-start user to verify empty state.

### Tests for User Story 5

- [x] T063 [P] [US5] Backend: add unit tests in `api/test/unit/notifications.spec.ts` covering list newest-first, unread count, mark-one-read idempotency, mark-all-read count, and user-owned filtering.

- [x] T064 [P] [US5] Backend: add integration tests in `api/test/integration/notifications.integration.spec.ts` for `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `POST /api/v1/notifications/read-all`, unauthenticated 401, and cross-user 404.

- [x] T065 [P] [US5] Frontend: add hook tests in `web/tests/unit/notifications-api.test.ts` verifying endpoint paths, query keys, and invalidation after mark-read mutations.

- [x] T066 [P] [US5] Frontend: add component tests in `web/tests/unit/notifications-center.test.tsx` for unread indicator, newest-first list, empty state, mark one read, and mark all read.

### Implementation for User Story 5

- [x] T067 [US5] Backend: create `NotificationsModule` in `api/src/notifications/notifications.module.ts` with `NotificationsController` and `NotificationsService`.

- [x] T068 [US5] Backend: create `NotificationsService` in `api/src/notifications/notifications.service.ts` with `list(userId, limit, cursor)` returning `items`, `unreadCount`, and `nextCursor`.

- [x] T069 [US5] Backend: implement `markRead(userId, notificationId)` in `api/src/notifications/notifications.service.ts`; update only rows matching both `id` and `userId`, throw 404-style error when missing.

- [x] T070 [US5] Backend: implement `markAllRead(userId)` in `api/src/notifications/notifications.service.ts`; update only unread rows for the authenticated user and return `{ updated }`.

- [x] T071 [US5] Backend: create `NotificationsController` in `api/src/notifications/notifications.controller.ts` with `GET /notifications`, `PATCH /notifications/:id/read`, and `POST /notifications/read-all` matching `contracts/notifications.md`.

- [x] T072 [US5] Frontend: create `useNotifications`, `useMarkNotificationRead`, and `useMarkAllNotificationsRead` in `web/src/features/dashboard/api/use-notifications.ts`, invalidating `['notifications']` after mutations.

- [x] T073 [US5] Frontend: create `NotificationsCenter` in `web/src/features/dashboard/components/notifications-center.tsx` using `Drawer`, `Button`, `Badge`, `Skeleton`, and localized read/unread labels.

- [x] T074 [US5] Frontend: add a Dashboard-local notifications entry point in `web/src/app/[locale]/(app)/dashboard/page.tsx` that shows unread count and opens `NotificationsCenter`.

- [x] T075 [US5] Frontend: update existing header bell in `web/src/components/layout/header.tsx` to use `useNotifications` unread count and open/route to the notifications center or Dashboard notifications area without hardcoded loading labels.

**Checkpoint 7**: US5 works independently and notification mutations update unread count without page reload.

---

## Phase 8: Accessibility, i18n, and Cross-Cutting Tests

**Purpose**: Prove the whole Dashboard meets constitution and success criteria across Arabic/English, loading/empty/error states, and reduced motion.

- [x] T076 [P] Frontend: add full Dashboard accessibility tests in `web/tests/a11y/dashboard.test.tsx` rendering the Dashboard in English with mocked successful queries and asserting zero `jest-axe` violations.

- [x] T077 [P] Frontend: extend `web/tests/a11y/dashboard.test.tsx` to render the Dashboard in Arabic with RTL messages and assert zero `jest-axe` violations.

- [x] T078 [P] Frontend: add Dashboard empty-state test in `web/tests/unit/dashboard-empty-states.test.tsx` verifying cold-start summary data produces instructive empty states for every widget.

- [x] T079 [P] Frontend: add Dashboard error-state test in `web/tests/unit/dashboard-error-states.test.tsx` verifying failed summary, failed daily plan, failed recommendation, and failed notifications each stay isolated to the affected widget.

- [x] T080 [P] Frontend: add reduced-motion test in `web/tests/unit/dashboard-reduced-motion.test.tsx` mocking `useReducedMotion` and verifying progress/number animation classes or motion behavior are minimized.

- [x] T081 Backend: update `api/test/integration/dashboard.integration.spec.ts` to verify the summary endpoint completes with DB-only behavior and does not call AI services.

- [x] T082 Frontend: ensure every progress component in dashboard widgets has an `aria-label` or `aria-labelledby` in `web/src/features/dashboard/components/*.tsx`.

- [x] T083 Frontend: inspect `web/src/features/dashboard/components/*.tsx` and replace any physical left/right spacing classes with logical `start/end/ps/pe` classes where direction matters.

- [x] T084 Frontend: inspect `web/src/features/dashboard/components/*.tsx` and remove any hardcoded English or Arabic strings; all user-facing copy must come from `web/src/messages/en.json` and `web/src/messages/ar.json`.

**Checkpoint 8**: Dashboard passes unit and a11y test coverage for all major states.

---

## Phase 9: Polish, Documentation, and Quality Gates

**Purpose**: Final cleanup, validation, and docs so implementation is merge-ready.

- [x] T085 [P] Backend: update `api/README.md` with the new Dashboard Summary and Notifications endpoints and the seed data expectations.

- [x] T086 [P] Frontend: update `web/README.md` with Dashboard route behavior, widgets, quick actions, AI fallback behavior, and test commands.

- [x] T087 Backend: run `cd api && npm run typecheck`; fix all type errors in `api/src/dashboard/`, `api/src/notifications/`, and related tests.

- [x] T088 Backend: run `cd api && npm run lint`; fix all lint errors in `api/src/dashboard/`, `api/src/notifications/`, and related tests.

- [x] T089 Backend: run `cd api && npm run test:unit`; fix failing dashboard/notifications unit tests.

- [x] T090 Backend: run `cd api && npm run test:integration`; fix failing dashboard/notifications integration tests.

- [x] T091 Backend: run `cd api && npm run build`; fix any build errors.

- [x] T092 Frontend: run `cd web && npm run typecheck`; fix all type errors in `web/src/features/dashboard/`, `web/src/app/[locale]/(app)/dashboard/page.tsx`, and related tests.

- [x] T093 Frontend: run `cd web && npm run lint`; fix all lint errors in dashboard files.

- [x] T094 Frontend: run `cd web && npm run test:unit`; fix dashboard hook/component tests.

- [x] T095 Frontend: run `cd web && npm run test:a11y`; fix all Dashboard accessibility violations in English and Arabic.

- [x] T096 Frontend: run `cd web && npm run build`; fix any production build errors.

- [x] T097 Cross-package: follow `specs/004-dashboard-user-home/quickstart.md` manual validation with `rich@coachak.test` and `cold@coachak.test`; record any unresolved deviations in this task before marking complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies; can start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1; blocks all user stories.
- **Phase 3 (US1 MVP)**: Depends on Phase 2; provides Dashboard shell and summary data needed by later UI stories.
- **Phase 4 (US2 Quick Actions)**: Depends on Phase 3 page shell; does not depend on AI or notifications.
- **Phase 5 (US3 AI Recommendation)**: Depends on Phase 3 page shell; independent from US2, US4, US5 after shell exists.
- **Phase 6 (US4 Weekly Goal + Streak)**: Depends on Phase 3 summary data; independent from AI and notifications.
- **Phase 7 (US5 Notifications)**: Depends on Phase 2 notification schema; UI integration depends on Phase 3 page shell.
- **Phase 8 (Accessibility/i18n tests)**: Depends on desired user stories being implemented.
- **Phase 9 (Polish)**: Depends on all selected stories and tests.

### User Story Dependencies

- **US1 (P1 MVP)**: First story. Required before useful Dashboard demo.
- **US2 (P1)**: Can start after US1 page shell exists. Adds home-screen action value.
- **US3 (P2)**: Can start after US1 page shell exists. Uses existing AI endpoints; no backend AI changes.
- **US4 (P2)**: Can start after US1 summary endpoint exists. Only adds UI around already-returned summary data.
- **US5 (P3)**: Can start after Phase 2 notification schema; backend can be built in parallel with US3/US4, frontend integrates after page shell.

### Within Each User Story

- Write tests first where listed.
- Backend schemas/utilities before services.
- Services before controllers.
- Frontend types/hooks before components.
- Components before page integration.
- Page integration before a11y/full-page tests.

---

## Parallel Opportunities

- Setup tasks T002–T005 can run in parallel.
- Foundational backend utility tasks T011–T014 and frontend type/message tasks T015–T017 can run in parallel after schema tasks.
- US1 tests T019–T024 can run in parallel.
- US1 frontend components T037–T042 can run in parallel after T036 and hooks T034–T035.
- US2, US3, and US4 can be implemented by separate agents after US1 page shell exists.
- US5 backend tasks T067–T071 can be implemented while US3/US4 frontend work is happening, as long as Phase 2 schema is complete.
- Cross-cutting tests T076–T080 can be written in parallel once page integration exists.

---

## Parallel Example: US1

```text
After Phase 2:
- Agent A: T019 + T020 + T014-related fixes in `api/test/unit/targets.spec.ts` and `api/test/unit/dashboard-date-range.spec.ts`
- Agent B: T021 + T022 in dashboard service/integration tests
- Agent C: T023 + T024 in frontend hook/widget tests

After T034-T036:
- Agent A: T037 GreetingHeader
- Agent B: T038 CaloriesWidget + T039 ProteinWidget
- Agent C: T040 WorkoutProgressWidget + T041 RecoveryWidget
- Agent D: T042 TodaysPlanWidget
```

## Parallel Example: US5

```text
After Phase 2:
- Agent A: T063 + T068 notifications service tests/implementation
- Agent B: T064 + T071 notifications controller integration
- Agent C: T065 + T072 frontend notification hooks
- Agent D: T066 + T073 notifications center UI
```

---

## Implementation Strategy

### MVP First (recommended)

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (US1) only.
3. Validate `GET /dashboard/summary`, `/ar/dashboard`, `/en/dashboard`, seeded populated user, and cold-start empty states.
4. Stop and demo. At this point the Dashboard already answers "What should I do today?" and "How am I progressing?"

### Incremental Delivery

1. US1: Dashboard shell + today's plan + progress widgets.
2. US2: Quick Actions.
3. US4: Weekly goal + streak motivation widgets.
4. US3: AI recommendation widget.
5. US5: Notifications Center.
6. Phase 8/9: full quality gates.

### Low-Cost Model Safety Notes

- If a task seems to require changing AI prompts, stop; use existing `/ai/*` endpoints instead.
- If a task seems to require building a workout or nutrition feature, stop; link or show coming soon.
- If a task introduces a UI string, update both message files in the same task.
- If a backend query lacks `where: { userId }`, treat it as a security bug.
- If one widget failure breaks the whole page, treat it as a spec failure.
