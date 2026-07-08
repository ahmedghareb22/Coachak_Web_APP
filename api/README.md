# Coachak API — AI Intelligence + Authentication + Dashboard (Milestones 2–4)

NestJS backend with mediated AI pipeline and custom JWT authentication.

## Prerequisites

- Node.js 20+
- Docker (PostgreSQL + pgvector and Redis via `docker-compose`)

## Setup

```bash
cd api
cp .env.example .env
docker compose up -d
npm install
npx prisma migrate deploy
npm run db:seed
npm run start:dev
```

API base URL: `http://localhost:3001/api/v1`

Local Docker ports: Postgres `localhost:5433`, Redis `localhost:6380`.

## Seed credentials

| Email | Password | Role | Onboarding |
|-------|----------|------|------------|
| `rich@coachak.test` | `CoachakDemo123!` | admin | complete |
| `cold@coachak.test` | `CoachakDemo123!` | user | incomplete |

## Auth endpoints

- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`
- `POST /auth/verify-email`, `POST /auth/resend-verification`
- `POST /auth/forgot-password`, `POST /auth/reset-password`
- `GET /auth/google`, `GET /auth/google/callback` (optional — requires Google env vars)
- `GET /auth/sessions`, `DELETE /auth/sessions/:id`

## User endpoints

- `GET /users/me`, `PUT /users/me`, `DELETE /users/me`
- `GET /users/me/onboarding`, `PUT /users/me/onboarding`

## Dashboard & notifications (Milestone 4)

- `GET /dashboard/summary` — DB-only aggregated metrics (calories, protein, workouts, recovery, weekly goal, streak). No AI calls.
- `GET /notifications` — List notifications for the signed-in user (newest first)
- `PATCH /notifications/:id/read` — Mark one notification read (404 if not owned)
- `POST /notifications/read-all` — Mark all unread notifications read

Seed data: `rich@coachak.test` receives three notifications (mix of read/unread). `cold@coachak.test` has incomplete onboarding and minimal activity for empty-state testing.

## Admin (requires admin role)

- `GET /admin/users`, `GET /admin/analytics`, `POST /admin/exercises`

## Workout platform (Milestone 5)

### Exercises

- `GET /exercises` — Paginated library with search, filters, `favoritesOnly`
- `GET /exercises/:id` — Localized exercise detail
- `POST /exercises/:id/favorite`, `DELETE /exercises/:id/favorite`

### Workouts & sessions

- `GET /workouts/active` — Current in-progress session (auto-abandons stale >24h)
- `POST /workouts` — Start session (`templateId`, `exerciseIds`, `force` to replace active)
- `GET /workouts` — Completed workout history (paginated)
- `GET /workouts/:id` — Session detail with grouped sets
- `POST /workouts/:id/sets` — Log a set (returns PR achievements)
- `PATCH /workouts/:id/exercises` — Add/remove/reorder exercises during session
- `POST /workouts/:id/complete`, `POST /workouts/:id/abandon`

### Templates & schedule

- `GET/POST /workout-templates`, `GET/PATCH/DELETE /workout-templates/:id`
- `POST /workout-templates/:id/duplicate`
- `GET /workout-schedule`, `PUT /workout-schedule/:weekday`

### Personal records

- `GET /personal-records` — Grouped PR list (`exerciseId` filter optional)

Seed data: `rich@coachak.test` has exercises, completed workouts, template, schedule, PRs, and favorites.

## Vision AI (Milestone 6)

Summary-only persistence for on-device form coaching. **No raw video, frames, or landmarks are stored or accepted by the API.**

- `POST /vision/sessions` — Save a completed Vision AI session summary
- `GET /vision/sessions` — Paginated list for the signed-in user
- `GET /vision/sessions/:id` — Owner-scoped summary detail (404 for other users)

Payload includes `exerciseKey`, `trackingMode`, `repCount` or `holdSeconds`, `score`, `durationSeconds`, `aborted`, `lowConfidence`, and up to five top form errors.

Seed data includes a sample vision session for `rich@coachak.test`.

Spec: `../specs/006-vision-ai/spec.md`

## Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Dev server with watch |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run test:unit` | Unit tests |
| `npm run test:integration` | Integration tests (requires Docker DB) |
| `npm run db:seed` | Seed rich + cold-start users |

## Documentation

- Auth spec: `../specs/003-authentication-user-management/spec.md`
- Dashboard spec: `../specs/004-dashboard-user-home/spec.md`
- Dashboard contracts: `../specs/004-dashboard-user-home/contracts/`
