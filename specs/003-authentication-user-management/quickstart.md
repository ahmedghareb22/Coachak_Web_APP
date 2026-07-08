# Quickstart: Authentication & User Management (Milestone 3)

**Feature**: `003-authentication-user-management` | **Date**: 2026-07-04

Setup and validation for the auth/user-management milestone. Builds on the Milestone 2 `api/`
Docker + Prisma setup and the Milestone 1 `web/` app.

## 1. Environment variables

Add to `api/.env` (and document in `api/.env.example`):

```env
# JWT / sessions
JWT_ACCESS_SECRET=change-me-access
JWT_REFRESH_SECRET=change-me-refresh
JWT_ACCESS_TTL=900            # seconds (15 min)
JWT_REFRESH_TTL=2592000       # seconds (30 days)
AUTH_COOKIE_DOMAIN=localhost
AUTH_COOKIE_SECURE=false      # true in production (HTTPS)

# Password hashing (argon2id) — tuned for the performance budget
ARGON2_MEMORY_COST=19456
ARGON2_TIME_COST=2

# Email provider: 'stub' (default, logs links) | 'smtp'
EMAIL_PROVIDER=stub
EMAIL_FROM=no-reply@coachak.app
# SMTP_* only when EMAIL_PROVIDER=smtp

# Google OAuth (leave blank to disable the Google button locally)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3001/api/v1/auth/google/callback

# Token TTLs
EMAIL_VERIFICATION_TTL=86400  # 24h
PASSWORD_RESET_TTL=3600       # 1h

# Frontend origin for post-OAuth redirect + CORS
WEB_APP_URL=http://localhost:3000
```

`api/src/config/env.ts` (existing Zod env schema) MUST be extended to validate these; the app
fails fast if a required secret is missing.

For `web/`, the existing `NEXT_PUBLIC_API_BASE_URL` already points at the API; ensure the API
client sends credentials (`withCredentials: true`) so the refresh cookie flows.

## 2. Database migration & seed

```powershell
cd api
docker compose up -d                 # Postgres (5433) + Redis (6380) from Milestone 2
npm run prisma:generate
npm run prisma:migrate               # applies the additive Milestone 3 migration
npm run db:seed                      # extended seed: 1 admin + verified/onboarded users
```

The migration only **adds** nullable `users` columns and the `sessions`, `social_identities`,
`auth_tokens` tables — Milestone 2 seed data and the AI Context Engine keep working.

The seed provisions the **first admin** (documented credentials in `api/README.md`), a verified
"rich" user with `onboarding_completed_at` set, and a "cold-start" user with it NULL.

## 3. Run

```powershell
# API
cd api ; npm run start:dev            # http://localhost:3001/api/v1

# Web (separate terminal)
cd web ; npm run dev                  # http://localhost:3000
```

With `EMAIL_PROVIDER=stub`, verification/reset links are printed to the API logs — copy them to
complete flows locally without a real inbox.

## 4. Validation scenarios (map to success criteria)

1. **Register → verify → login (SC-001, US1)**: `POST /auth/register`; find the verification link
   in API logs; `POST /auth/verify-email`; `POST /auth/login` → receive access token + refresh
   cookie. Reload the web app → still signed in (SC-010).
2. **Route protection & refresh (SC-002/003, US2)**: hit a protected endpoint with no token →
   `401`. Log in, access it → `200`. Wait for access-token expiry (or force it) → client
   auto-refreshes via `/auth/refresh` with no re-login. Revoke the session → next call `401`.
3. **Onboarding feeds AI (SC-005, US3)**: complete `PUT /users/me/onboarding`; then call the
   Milestone 2 context/diagnostic endpoint for that user → confirm profile/goals/preferences are
   populated (non-empty) in the assembled context.
4. **RBAC (SC-004, US7)**: as the seeded `user`, `GET /admin/users` → `403`. As the seeded
   `admin` → `200`. Unauthenticated → `401`.
5. **Password reset (US5)**: `POST /auth/forgot-password` (unknown email → same `200` response,
   SC-006); for a known account use the logged reset link + `POST /auth/reset-password`; confirm
   old password fails, new works, and prior sessions are revoked.
6. **Account deletion (SC-011)**: `DELETE /users/me`; confirm the user + sessions + social/tokens
   are gone and the user's AI memory is removed (Milestone 2 `MemoryEngineService`).

Plus enumeration checks (SC-006): register/login/forgot messaging is indistinguishable for
existing vs non-existing emails.

## 5. Quality gates (must pass before merge)

```powershell
cd api  ; npm run typecheck ; npm run lint ; npm run test:unit ; npm run test:integration ; npm run test:contract ; npm run build
cd web  ; npm run typecheck ; npm run lint ; npm run test:unit ; npm run test:a11y ; npm run build
```

- No secret/hash/token in any response or log (SC-007) — verified by contract tests + Pino
  redaction.
- Every auth/onboarding/profile screen: Arabic + English, RTL correct, 0 a11y violations,
  loading/empty/error states, design-system tokens only (SC-008).
- CI (`.github/workflows/ci.yml`) runs both packages with Dockerized Postgres/Redis.
