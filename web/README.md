# Coachak Web (Foundation + Authentication + Dashboard)

Next.js 16 application for **Coachak Plus** — Arabic-first, design-system-driven shell with authentication, onboarding, and profile management.

## Prerequisites

- Node.js 20 LTS
- npm
- Coachak API running on `http://localhost:3001` (see `../api/README.md`)

## Setup

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/ar` (RTL).

## Session model

- **Access token**: stored in memory only (Zustand session store). Never written to `localStorage`.
- **Refresh token**: httpOnly cookie set by the API (`/api/v1/auth`). The browser sends it automatically via `withCredentials: true`.
- **Bootstrap**: on protected routes, `RouteGuard` calls `POST /auth/refresh` then `GET /users/me` to restore the session after a hard refresh.

## Auth & app routes

| Route | Purpose |
|-------|---------|
| `/login` | Email/password sign-in |
| `/register` | Create account (email verification required) |
| `/verify-email` | Consume verification token from email link |
| `/forgot-password` | Request password reset |
| `/reset-password` | Complete password reset with token |
| `/google-callback` | OAuth bridge after Google redirect |
| `/onboarding` | 7-step personalization wizard (protected) |
| `/profile` | Profile edit, sessions, account deletion (protected) |
| `/dashboard` | User home: greeting, progress widgets, quick actions, AI recommendation, notifications (protected) |
| `/exercises` | Exercise library with search, filters, favorites (protected) |
| `/exercises/[id]` | Exercise detail with **Start workout** (protected) |
| `/workouts` | Workout home: start/resume session, navigation (protected) |
| `/workouts/session/[id]` | Live session: log sets, rest timer, PR badges (protected) |
| `/workouts/history` | Completed workout list (protected) |
| `/workouts/records` | Personal records browser (protected) |
| `/workouts/templates` | Template CRUD (protected) |
| `/workouts/schedule` | Weekly template schedule (protected) |
| `/vision` | Vision AI exercise picker (protected) |
| `/vision/session/[exercise]` | Live camera-coached session (protected) |
| `/vision/history` | Saved Vision AI summaries (protected) |

Locale-prefixed paths apply to all routes (`/ar/login`, `/en/workouts`, etc.).

## Vision AI (Milestone 6)

On-device MediaPipe Pose + deterministic rule engine in the browser. Only session **summaries** are sent to the API.

### Setup

1. Download `pose_landmarker_full.task` from [MediaPipe Pose Landmarker](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker) and place it at `web/public/models/pose_landmarker_full.task` (see `public/models/README.md`).
2. Use HTTPS or `localhost` — camera access requires a secure context.
3. Grant camera permission when starting a session at `/vision/session/squat` (or another supported exercise).

Supported launch exercises: squat, biceps curl, push-up, deadlift, lunge, plank, jumping jacks.

Feature code: `src/features/vision/` (engine, hooks, components, optional `workers/pose.worker.ts`).

Spec: `../specs/006-vision-ai/spec.md`

## Workout session store

Ephemeral UI state for live sessions lives in `src/features/workouts/stores/workout-session-store.ts`:

- Rest timer countdown, pause/skip/adjust
- Pending set retry queue when API log-set fails
- In-session PR celebration state

Persisted workout data uses TanStack Query + API (`src/features/workouts/api/`).

## Dashboard behavior (Milestone 4)

- Redirects to `/onboarding` when `user.onboardingCompleted` is false.
- **Fast path**: `GET /dashboard/summary` loads calories, protein, workouts, recovery, weekly goal, and streak independently with skeleton/empty/error states per widget.
- **Slow paths**: Today's Plan (`GET /ai/daily-plan`) and Coach Recommendation (`POST /ai/recommendations`) load separately; AI failure shows a localized fallback without breaking other widgets.
- **Quick Actions**: Routes to `/workouts` and `/nutrition` where available; unimplemented actions show a coming-soon toast.
- **Notifications**: Header bell opens `NotificationsCenter` drawer with unread badge; supports mark-one and mark-all-read.
- **i18n**: All copy from `dashboard` namespace in `en.json` / `ar.json`; Arabic RTL uses logical spacing.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict check |
| `npm run test:unit` | Vitest unit tests |
| `npm run test:a11y` | jest-axe accessibility tests |
| `npm run test:e2e` | Playwright shell smoke tests |
| `npm run format` | Prettier |

## Key paths

- Design tokens: `src/styles/globals.css`
- i18n messages: `src/messages/ar.json`, `src/messages/en.json`
- Auth feature: `src/features/auth/`
- Dashboard feature: `src/features/dashboard/`
- Exercises feature: `src/features/exercises/`
- Workouts feature: `src/features/workouts/`
- Vision AI feature: `src/features/vision/`
- Route protection: `src/proxy.ts`, `src/lib/auth/route-guard.tsx`
- Session store: `src/stores/session-store.ts`
- API client: `src/lib/api/client.ts`
- Auth spec: `../specs/003-authentication-user-management/`
- Dashboard spec: `../specs/004-dashboard-user-home/`
- Workout platform spec: `../specs/005-workout-platform/`
- Vision AI spec: `../specs/006-vision-ai/`

## Test login (seeded API user)

- Email: `rich@coachak.test`
- Password: `CoachakDemo123!`

## References

- [COACHAK_DESIGN_SYSTEM.md](../COACHAK_DESIGN_SYSTEM.md)
- [Constitution](../.specify/memory/constitution.md)
- [Authentication spec](../specs/003-authentication-user-management/spec.md)
