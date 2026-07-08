# Phase 0 Research: Workout Platform

All Technical Context items were resolvable from the existing codebase, API spec, and constitution; there are no open `NEEDS CLARIFICATION` markers. This document records the decisions, rationale, and rejected alternatives.

## R1. Session persistence model

**Decision**: Extend the existing `Workout` table with lifecycle fields (`status`, `startedAt`, `completedAt`, optional `templateId`) rather than introducing a separate `WorkoutSession` entity. Sets remain in `WorkoutSet` linked to `Workout`.

**Rationale**:
- `Workout`, `Exercise`, `WorkoutSet` already exist in Prisma and seed data; dashboard streak/weekly counts and `workout.source.ts` already query `Workout`.
- API spec (`API_SPEC.md`) already documents `POST /workouts`, `POST /workouts/:id/sets` — extending beats replacing.
- A single entity avoids sync between "session" and "completed workout" and keeps AI context consumers unchanged.

**Status enum**: `in_progress` | `completed` | `abandoned`.

**Alternatives considered**:
- *Separate `WorkoutSession` table*: rejected — duplicates data, requires migration of dashboard queries, adds join complexity.
- *Client-only sessions until complete*: rejected — fails resume-across-reload (US2 scenario 6) and concurrent-device guard (edge case).

## R2. Personal record metric rules

**Decision**: Track three metrics per user per exercise:

| Metric | Key | Rule | First-set behavior |
|--------|-----|------|-------------------|
| Max weight | `max_weight` | Highest `weight` (kg) in any single set | Store baseline; no celebration toast |
| Max reps | `max_reps` | Highest `reps` in any single set (bodyweight-friendly) | Store baseline; no celebration |
| Max set volume | `max_set_volume` | Highest `reps × weight` for a single set | Store baseline; no celebration |

**PR celebration**: Return `isNewRecord: true` only when the new value **strictly exceeds** the stored value. Ties do not trigger PR UI (FR acceptance scenario 4).

**Weight display**: Stored and computed in kg. Zero/null weight treated as bodyweight (volume = 0 for volume metric unless product later defines bodyweight equivalents — out of scope).

**Alternatives considered**:
- *Max reps at exact weight buckets*: deferred — adds UX complexity (which bucket?) without spec mandate; can extend `PersonalRecord.weightBucket` later.
- *Recompute PRs from full history on each read*: rejected — O(n) over all sets on every list request; incremental update on set save is simpler and testable.

## R3. Single active session enforcement

**Decision**: Enforce at the service layer: before creating a workout with `status = in_progress`, check for an existing in-progress workout for the user. Return `409` with `{ activeWorkoutId }` unless the client passes `force: true` (which marks the prior session `abandoned`).

**Rationale**: Spec edge case "only one active session per user". DB-level partial unique index `(userId) WHERE status = 'in_progress'` adds defense in depth.

**Stale sessions**: Auto-abandon in-progress workouts older than 24 hours on next `GET /workouts/active` (configurable constant), with a user-visible notice when resuming is no longer offered.

**Alternatives considered**:
- *Allow multiple in-progress*: rejected — violates spec and confuses resume UX.
- *Redis session lock*: rejected — unnecessary for MVP single-device assumption.

## R4. Rest timer architecture

**Decision**: Client-only rest timer in `workout-session-store.ts` (Zustand). States: `idle` | `running` | `paused`. Default duration 90s; user can skip or adjust ±15s. Display numeric countdown + `aria-live="polite"` announcement at start/end.

**Rationale**: Timer state is ephemeral and does not need persistence across page reloads for MVP (user can restart). Avoids API polling/WebSocket cost. Meets FR-013 and reduced-motion (static remaining time, no pulse animation when `prefers-reduced-motion`).

**Alternatives considered**:
- *Persist timer end time on Workout*: rejected — over-engineering for MVP.
- *Web Worker timer*: deferred unless mobile background tab drift is observed in QA.

## R5. Set save failure / offline tolerance

**Decision**: Optimistic UI with a pending queue in Zustand. On API failure, set moves to `pendingSets[]` with retry button; user must confirm before discarding. Successful retry clears pending entry and refreshes TanStack Query cache.

**Rationale**: Spec requires friendly retry and no silent data loss. Full offline-first (IndexedDB sync) is explicitly out of scope; a lightweight queue satisfies the edge case without a service worker.

## R6. Exercise catalog i18n

**Decision**: Add Arabic content columns on `Exercise` (`nameAr`, `instructionsAr`, `commonMistakesAr`) alongside existing English fields (`name`, `instructions`, `commonMistakes`). API resolves display fields from `User.preferredLanguage` (fallback `Accept-Language`, default `en`). Seed expands to ~20–30 bilingual exercises.

**Rationale**: Catalog content is data, not UI chrome — belongs in DB per constitution Arabic-first mandate. Paired columns are simpler than a JSON localization blob for Prisma queries and admin seeding.

**Alternatives considered**:
- *UI-only translation keys per exercise id*: rejected — does not scale for admin-seeded catalog.
- *Separate `ExerciseTranslation` table*: rejected for MVP — YAGNI until CMS workflow exists.

## R7. Exercise library search & filters

**Decision**: `GET /exercises` supports query params: `search`, `category`, `muscleGroup`, `difficulty`, `favoritesOnly` (requires auth), `page`, `pageSize` (default 20, max 50). Search uses case-insensitive `contains` on localized name fields. Debounce 300ms on the client.

**Rationale**: Matches API spec filters; pagination satisfies FR-007 and SC-005. Index on `(category, muscleGroup, difficulty)` optional in migration if explain analyze shows need.

## R8. Templates and weekly schedule

**Decision**:
- `WorkoutTemplate` (user-owned) + `WorkoutTemplateItem` (ordered exercises with optional `defaultSets`, `defaultReps`, `defaultWeight`).
- `WeeklyScheduleEntry`: one row per `(userId, weekday)` where `weekday` uses the same codes as onboarding (`sun`, `mon`, …). `templateId` null = rest/unassigned.
- Schedule view filters to user's `workoutDays` from profile; other days shown disabled or hidden per design system density.

**Start from template**: `POST /workouts` with `{ templateId }` creates in-progress workout and pre-creates zero-weight placeholder set rows is **not** used — instead session UI shows planned exercises with empty set lists; user logs sets on demand (simpler, matches ad-hoc flow).

**Alternatives considered**:
- *Embed schedule in template*: rejected — schedule is per-user day mapping, not template property.
- *Pre-create empty sets from template defaults*: rejected — creates clutter; defaults are hints in UI only.

## R9. Favorites

**Decision**: `FavoriteExercise` join table `(userId, exerciseId)` composite PK. Toggle via `POST /exercises/:id/favorite` and `DELETE /exercises/:id/favorite`. Library filter `favoritesOnly=true`.

**Rationale**: Minimal surface; no duplicate exercise data.

## R10. Frontend data-fetching pattern

**Decision**: TanStack Query hooks mirroring M4 (`features/workouts/api`, `features/exercises/api`). Query keys: `['exercises', filters]`, `['exercise', id]`, `['workouts', 'history', page]`, `['workouts', 'active']`, `['workouts', id]`, `['personal-records']`, `['templates']`, `['schedule']`. Mutations invalidate relevant keys; completing a workout also invalidates `['dashboard','summary']`.

**Rationale**: Consistent with codebase; independent loading/error states per screen (FR-009).

## R11. Route map & navigation integration

**Decision**:

| Route | Purpose |
|-------|---------|
| `/workouts` | Home: start blank, resume active, links to history/templates/schedule/records |
| `/workouts/session/[id]` | Live session |
| `/workouts/history`, `/workouts/history/[id]` | History list + detail |
| `/workouts/records` | Personal records browser |
| `/workouts/templates`, `/workouts/templates/[id]` | Template CRUD |
| `/workouts/schedule` | Weekly planner |
| `/exercises`, `/exercises/[id]` | Library + detail |

Remove `/workouts` from `COMING_SOON_ROUTES` in `recommendation-action.ts`. Dashboard Quick Action already points to `/workouts`.

## R12. Dashboard workout count compatibility

**Decision**: Migration sets existing seed workouts to `status = completed`. Update `dashboard.service.ts` and `getStreakDays` to filter `status = completed` (or `completedAt IS NOT NULL`) so in-progress sessions do not inflate streak/weekly widgets.

**Rationale**: SC-006 requires dashboard to reflect completed sessions only.

## R13. Injury/equipment warnings

**Decision**: Exercise detail and library cards show a non-color-only warning badge when exercise `equipment` tags don't intersect user equipment or when exercise muscle group conflicts with user `injuries` (simple string match on seeded injury codes). Informational only — does not block starting a session (spec: blocking optional).

## R14. Volume and session summary

**Decision**: Session total volume = sum of `reps × weight` across all sets (weight 0 → contributes 0). Duration = `completedAt - startedAt` in minutes. Calories: reuse optional `caloriesBurned` on `Workout` with a simple MET estimate when profile weight exists; omit when unknown.

## Summary of resolved unknowns

| Item | Resolution |
|------|-----------|
| Session vs workout entity | Extend `Workout` with status/lifecycle (R1) |
| PR metric definitions | max_weight, max_reps, max_set_volume (R2) |
| One active session | Service check + 409 + optional force (R3) |
| Rest timer | Client Zustand, accessible countdown (R4) |
| Failed set save | Pending queue + retry (R5) |
| Exercise bilingual content | DB paired AR columns (R6) |
| Library performance | Paginated + debounced search (R7) |
| Templates & schedule | Template + item + weekly entry tables (R8) |
| Favorites | Join table + toggle endpoints (R9) |
| Frontend pattern | TanStack Query + session Zustand (R10) |
| Routes | See R11 table |
| Dashboard counts | completed-only filter (R12) |
| Injury/equipment UX | Informational badge (R13) |
| Summary calculations | volume/duration helpers (R14) |
