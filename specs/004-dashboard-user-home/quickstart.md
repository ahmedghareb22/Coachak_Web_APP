# Quickstart & Validation: Dashboard & User Home

This guide validates the Dashboard feature end-to-end. It assumes Milestones 1–3 are implemented and the seeded demo user exists. It does **not** contain implementation code — see `tasks.md` (after `/speckit.tasks`) for the build steps.

## Prerequisites

- Node.js 20 LTS, npm
- PostgreSQL running (project Docker: port `5433`) and Redis (port `6380`)
- API deps installed (`api/`), web deps installed (`web/`)
- Seeded demo user: `rich@coachak.test` / `CoachakDemo123!`
- `web/.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1`

## Setup

```bash
# API: apply the new Notification migration and (re)seed
cd api
npx prisma migrate dev --name add_notifications
npm run seed        # ensure demo user + some workouts/nutrition/recovery/notifications

# Run API (port 3001)
npm run start:dev

# Web (separate terminal, port 3000)
cd ../web
npm run dev
```

> Seed data should include, for the demo user: a few workouts across recent days (for streak + weekly goal), today's nutrition logs (for calories/protein), at least two recovery scores (for trend), a hydration habit, and 2–3 notifications (at least one unread). If the seed lacks these, the widgets should still render their empty states.

## Manual validation scenarios

### 1. Today's plan + progress at a glance (User Story 1 — P1)

1. Sign in as the demo user and land on `/ar/dashboard` (or `/en/dashboard`).
2. **Expect**: personalized greeting with the user's name and time-of-day; Today's Plan summary; Calories, Protein, Workout Progress, and Recovery widgets populated with the user's data.
3. Throttle the network (DevTools → Slow 3G) and reload.
4. **Expect**: each widget shows a **skeleton** (not a spinner) while loading; no layout shift when data arrives.
5. Sign in as a fresh user with no logged data.
6. **Expect**: each widget shows an **instructive empty state** with a next action — never blank or an error.

### 2. Quick Actions (User Story 2 — P1)

1. On the Dashboard, locate Quick Actions (Start Workout, Log Meal, Log Water, View Plan).
2. Activate each with mouse and with keyboard (Tab + Enter).
3. **Expect**: each routes to its destination; features not yet available show a clear "coming soon" state (no dead end/error); every action is keyboard-focusable with a visible focus ring and ≥ 44×44px.

### 3. AI recommendation (User Story 3 — P2)

1. Observe the AI Recommendation widget (AI gradient treatment).
2. **Expect**: one recommendation with a reason and a suggested action.
3. Stop the API (or point it to an unreachable port) and reload the Dashboard.
4. **Expect**: the recommendation widget shows a friendly fallback; all summary widgets and notifications still render (SC-007). Restart the API and confirm recovery.

### 4. Weekly goal + streak (User Story 4 — P2)

1. **Expect**: streak shows the correct consecutive-day count; weekly-goal shows completed vs. target training days for the current (Saturday-start) week.
2. As a user with no history: streak shows an encouraging starting state (not a bare "0").

### 5. Notifications Center (User Story 5 — P3)

1. **Expect**: an unread indicator on the notifications entry point.
2. Open the center → notifications listed newest-first; unread visually distinct.
3. Mark one (and then all) as read → return to Dashboard → unread indicator updates.
4. As a user with no notifications: center shows an instructive empty state.

### 6. i18n / RTL / dark mode / reduced motion

1. Toggle language AR ↔ EN → all copy translated, layout mirrors correctly in RTL, numerals/units localized, no clipped/overlapping elements.
2. Toggle dark mode → correct dark palette (not inverted colors).
3. Enable OS "reduce motion" → number/progress count animations are minimized/disabled.

## Automated checks

```bash
# API
cd api
npm run typecheck
npm run lint
npm run test:unit          # includes dashboard-summary.spec, targets.spec, notifications.spec
npm run test:integration   # includes dashboard.integration, notifications.integration

# Web
cd ../web
npm run typecheck
npm run lint
npm run test:unit          # dashboard widget/hook unit tests
npm run test:a11y          # dashboard.test.tsx → zero axe violations in AR + EN
```

## Contract checks

- `GET /api/v1/dashboard/summary` returns the envelope and shape in `contracts/dashboard-summary.md` for a populated user and the documented empty-state shape for a new user.
- `GET /api/v1/notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` behave per `contracts/notifications.md`, including 404 when a notification does not belong to the caller.

Quick API smoke (PowerShell):

```powershell
$login = Invoke-RestMethod -Uri http://localhost:3001/api/v1/auth/login -Method Post -ContentType 'application/json' -Body (@{ email='rich@coachak.test'; password='CoachakDemo123!' } | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.data.accessToken)" }
Invoke-RestMethod -Uri http://localhost:3001/api/v1/dashboard/summary -Headers $headers
Invoke-RestMethod -Uri http://localhost:3001/api/v1/notifications -Headers $headers
```

## Success criteria mapping

| Scenario above | Spec Success Criteria |
|----------------|----------------------|
| 1 (skeletons/empty) | SC-001, SC-004 |
| Load timing (throttled reload interactive) | SC-002 |
| 2 (one-click actions) | SC-003 |
| 6 (a11y/RTL) + `test:a11y` | SC-005, SC-006 |
| 3 (AI down) | SC-007 |
| 4 (streak/recommended action identifiable) | SC-008 |
| Data freshness after action | SC-009 |
