# Quickstart & Validation: Workout Platform

This guide validates the Workout Platform end-to-end. It assumes Milestones 1–4 are implemented and the seeded demo user exists. It does **not** contain implementation code — see `tasks.md` (after `/speckit.tasks`) for build steps.

## Prerequisites

- Node.js 20 LTS, npm
- PostgreSQL running (project Docker: port `5433`) and Redis (port `6380`)
- API deps installed (`api/`), web deps installed (`web/`)
- Seeded demo user: `rich@coachak.test` / `CoachakDemo123!`
- `web/.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1`

## Setup

```bash
# API: apply workout platform migration and (re)seed
cd api
npx prisma migrate dev --name workout_platform
npm run seed        # bilingual exercises, templates, schedule, history, PRs

# Run API (port 3001)
npm run start:dev

# Web (separate terminal, port 3000)
cd ../web
npm run dev
```

> Seed should include: 20+ bilingual exercises, completed workout history for `rich@coachak.test`, at least one workout template assigned to a schedule day, and sample personal records. Cold-start user `cold@coachak.test` should have no workout history for empty-state testing.

## Manual validation scenarios

### 1. Exercise Library (User Story 1 — P1)

1. Sign in as `rich@coachak.test` and open `/ar/exercises`.
2. **Expect**: searchable, filterable exercise cards with skeleton on first load.
3. Search for an exercise name in Arabic and English.
4. **Expect**: results update within ~1s; clear filters restores full list.
5. Open an exercise detail page.
6. **Expect**: instructions, muscles, difficulty, common mistakes; optional media when seeded.
7. Sign in as `cold@coachak.test` with no data — library still populates (catalog is shared).
8. Toggle language AR ↔ EN on library and detail — all copy translated, RTL mirrors correctly.

### 2. Live workout session (User Story 2 — P1)

1. From an exercise detail, tap **Start Workout** (or use Dashboard Quick Action → `/workouts`).
2. Log at least two sets across two exercises with reps and weight.
3. Start the rest timer after a set — skip and adjust duration.
4. **Expect**: visible countdown with accessible label; reduced-motion shows static time without pulse.
5. Complete the session.
6. **Expect**: summary shows duration, exercises, sets, total volume.
7. Open `/workouts/history` — new session appears newest-first.
8. Start a session, navigate away, return.
9. **Expect**: prompt to resume or discard — not a blank screen.
10. Start a second session while one is active without force.
11. **Expect**: blocked with option to finish/discard existing session.

### 3. Workout history (User Story 3 — P2)

1. Open `/workouts/history` as `rich@coachak.test`.
2. **Expect**: sessions listed with name, date, duration, key stats.
3. Open a session detail — all exercises and sets visible.
4. Sign in as `cold@coachak.test`.
5. **Expect**: instructive empty state with action to start first workout.

### 4. Personal records (User Story 4 — P2)

1. Log a set with weight higher than the seeded PR for that exercise.
2. **Expect**: in-session PR indicator at save time.
3. Log a tie with existing PR.
4. **Expect**: no false PR celebration.
5. Open `/workouts/records`.
6. **Expect**: records grouped by exercise with date achieved.

### 5. Templates & weekly schedule (User Story 5 — P3)

1. Create a template with 3+ exercises and default rep targets.
2. Assign it to a workout day on `/workouts/schedule`.
3. Start the planned workout from the schedule.
4. **Expect**: live session pre-loads template exercises.
5. Duplicate and delete a template — list updates.

### 6. Favorites (User Story 6 — P3)

1. Favorite an exercise from detail view.
2. Filter library to favorites only.
3. Unfavorite — list updates.
4. Filter with zero favorites — instructive empty state.

### 7. Dashboard integration (SC-006)

1. Complete a workout.
2. Visit `/dashboard`.
3. **Expect**: workout progress widget reflects the new completed session (today/this week counts).

### 8. Accessibility & i18n

1. Run keyboard-only navigation through library → session → set entry → timer.
2. **Expect**: visible focus, 44×44 targets, no WCAG AA violations (see automated checks).
3. Verify Arabic session controls and set tables mirror without breaking numeric alignment.

## Automated checks

```bash
# API
cd api
npm run typecheck
npm run lint
npm run test:unit          # exercises, workouts, personal-records, templates, volume.util
npm run test:integration   # exercises, workouts, templates integration specs

# Web
cd ../web
npm run typecheck
npm run lint
npm run test:unit
npm run test:a11y          # exercises.test.tsx, workout-session.test.tsx
npm run build
```

## Contract references

- [exercises.md](./contracts/exercises.md)
- [workouts-sessions.md](./contracts/workouts-sessions.md)
- [workout-templates.md](./contracts/workout-templates.md)
- [personal-records.md](./contracts/personal-records.md)
- [favorites.md](./contracts/favorites.md)

## Data model reference

See [data-model.md](./data-model.md) for Prisma entities, state transitions, and migration notes.

## Demo credentials

| User | Password | Purpose |
|------|----------|---------|
| `rich@coachak.test` | `CoachakDemo123!` | Full data: history, templates, schedule, PRs |
| `cold@coachak.test` | `CoachakDemo123!` | Empty history / cold-start empty states |
