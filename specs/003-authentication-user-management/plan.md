# Implementation Plan: Authentication & User Management (Milestone 3)

**Branch**: `003-authentication-user-management` | **Date**: 2026-07-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-authentication-user-management/spec.md`

## Summary

Milestone 3 replaces the Milestone 1 redirect-only route-protection skeleton with a real,
secure authentication and user-management system, and produces the identity + profile +
onboarding data that the Milestone 2 AI Context Engine already expects to consume.

**Technical approach**: A **custom NestJS authentication module** (not a hosted auth provider)
issues short-lived **access JWTs** (Bearer) and long-lived, **rotating refresh tokens** stored
hashed in a `sessions` table and delivered as an httpOnly Secure cookie. Passwords are hashed
with **argon2id**. Email verification and password reset use opaque, hashed, single-use,
time-limited tokens delivered through a **pluggable `EmailService`** (stub provider by default,
mirroring the Model Router pattern). **Google social login** uses the OAuth 2.0 Authorization
Code flow with an email-based account-linking policy. **RBAC** (User/Admin) is enforced
server-side via a Nest guard + `@Roles()` decorator, with the role embedded in the access JWT.
Onboarding and profile data extend the existing `users` table (additive, nullable migrations so
Milestone 2 seed data keeps working) and flow unchanged into the Context Engine's profile source.
The frontend swaps the placeholder session store for a real auth store + React Query hooks,
real route protection, and fully localized (Arabic/English, RTL), accessible, design-system
compliant auth/onboarding/profile screens.

This resolves the one contradiction flagged in the spec: the execution plan's "Supabase Auth"
mention loses to the constitution's approved stack (**JWT + refresh rotation + Google login +
RBAC**); Supabase remains reserved for Storage only. See `research.md` R1 for the full rationale.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) — NestJS 11 backend (`api/`), Next.js 16 App
Router frontend (`web/`).

**Primary Dependencies**:
- Backend (new): `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`,
  `passport-google-oauth20`, `argon2`, `@nestjs/throttler`, `cookie-parser`, existing `zod`,
  `@prisma/client` / `@prisma/adapter-pg`, `ioredis`, `nestjs-pino`.
- Frontend (existing): `@tanstack/react-query`, `zustand`, `next-intl`, `axios`, `zod`,
  `react-hook-form` (+ `@hookform/resolvers`) for auth forms, `sonner`, shadcn/ui, `framer-motion`.

**Storage**: PostgreSQL 16 (extends `users`; new `sessions`, `social_identities`,
`auth_tokens` tables via additive Prisma migrations). Redis for refresh-token/session
revocation denylist and rate-limit counters (already provisioned in `api/docker-compose.yml`).

**Testing**: Jest — `test:unit` (token service, argon2 hashing, guards, RBAC, email/Google
stubs), `test:integration` (full auth flows against Dockerized Postgres/Redis),
`test:contract` (endpoint envelope shapes). Frontend: Vitest + Testing Library + `jest-axe`
for the auth/onboarding/profile screens; `test:a11y` gate.

**Target Platform**: Linux server (NestJS API), modern browsers (Next.js web), Arabic-first.

**Project Type**: Web application — backend (`api/`) + frontend (`web/`).

**Performance Goals**: Auth endpoints p95 < 300ms (excluding external Google round-trip);
session refresh transparent to the user; frontend auth screens < 2s initial load, 60 FPS
transitions (per constitution Performance Budgets).

**Constraints**: No secret, token, or password hash ever returned to the client or logged;
access token lifetime ≈ 15 min, refresh ≈ 30 days with rotation + reuse detection; auth
endpoints rate-limited; all screens RTL + dark-mode + accessible (WCAG AA); server is the source
of truth for all validation and authorization.

**Scale/Scope**: Backend auth module (~10 endpoints) + user/onboarding endpoints + RBAC;
frontend ~7 screens (login, register, verify-email, forgot-password, reset-password, onboarding
wizard, profile/settings) plus route-guard wiring and account-deletion. Two roles.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: All auth/onboarding/profile screens use only approved tokens
  (Primary Blue for actions; semantic Success/Danger for validation; 4px spacing; approved
  radii/shadows; Lucide outline icons; 150–350ms ease-out motion). The **AI gradient is NOT
  used** here — these are not AI Coach surfaces. Design Review Checklist applies before merge.
- [x] **Arabic-First i18n**: Every screen ships Arabic + English with correct RTL; all copy
  (labels, validation, errors, emails' user-facing text) via `next-intl` / message catalogs; no
  hardcoded strings. RTL is a merge gate.
- [x] **AI-Platform Mediation**: This milestone contains **no direct AI model calls**. Its only
  AI relationship is *producing* the profile/onboarding data the Context Engine reads and
  *coordinating* AI-memory deletion on account deletion via the existing Milestone 2 service.
- [x] **Component-Driven**: Reuse existing shadcn/ui primitives (Button, Input, Form field,
  Card, Modal, toast). Business logic (token handling, guards, hashing) lives in NestJS
  services/guards and frontend hooks/stores — never in UI components. Every screen defines
  loading (skeleton) / empty / error states.
- [x] **Accessibility**: Forms are keyboard-navigable with visible focus, ARIA labels, 44×44
  targets, one primary action per screen, field-level error association; auth flow reachable in
  ≤3 clicks; automated a11y checks (0 violations) gate merge.
- [x] **Performance Budgets**: Auth screens < 2s load, lazy-load the onboarding wizard steps;
  argon2 params tuned to stay responsive; no heavy client bundles. Refresh is transparent.
- [x] **Quality Gates**: Spec + this plan precede implementation; TypeScript strict, zero lint
  errors, unit/integration/contract tests planned; **approved stack used** (Next.js 16, NestJS,
  PostgreSQL, Redis, JWT+refresh+Google+RBAC per constitution). **No deviation** → Complexity
  Tracking empty.

**Result**: PASS (initial). No violations; Complexity Tracking not required. Re-checked after
Phase 1 design below — still PASS (see end of Phase 1).

## Project Structure

### Documentation (this feature)

```text
specs/003-authentication-user-management/
├── spec.md              # Feature specification (already created)
├── plan.md              # This file
├── research.md          # Phase 0 — decisions & rationale
├── data-model.md        # Phase 1 — schema extensions & entities
├── quickstart.md        # Phase 1 — setup & validation scenarios
├── contracts/           # Phase 1 — API + frontend contracts
│   ├── auth-endpoints.md
│   ├── user-endpoints.md
│   ├── rbac.md
│   └── frontend-auth.md
└── tasks.md             # Phase 2 — created by /speckit.tasks (NOT here)
```

### Source Code (repository root)

Backend — new `auth`, `users`, and shared guard code under the existing NestJS app:

```text
api/
├── prisma/
│   ├── schema.prisma                 # extend User; add Session, SocialIdentity, AuthToken
│   ├── migrations/                   # additive migrations (nullable columns, new tables)
│   └── seed/seed.ts                  # seed one Admin + verified users (extend existing seed)
├── src/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts        # /auth/* endpoints
│   │   ├── auth.service.ts           # register/login/logout/verify/reset orchestration
│   │   ├── token.service.ts          # access JWT sign/verify + refresh issue/rotate/revoke
│   │   ├── password.service.ts       # argon2id hash/verify + strength policy
│   │   ├── session.service.ts        # sessions table CRUD + reuse detection + Redis denylist
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts        # passport-jwt (access token)
│   │   │   └── google.strategy.ts     # passport-google-oauth20
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   └── schemas/                   # Zod: register/login/reset/onboarding DTO schemas
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts        # /users/me, /users/me/onboarding, DELETE /users/me
│   │   └── users.service.ts           # profile read/update, onboarding, account deletion
│   ├── email/
│   │   ├── email.module.ts
│   │   ├── email.service.ts           # interface (send verification / reset)
│   │   └── providers/{stub,smtp}.provider.ts   # stub default; real provider config-only
│   ├── common/
│   │   ├── errors/auth-error.ts       # AuthError codes + exception filter (mirrors AiError)
│   │   └── ...                         # existing structured-output/telemetry/logging
│   └── app.module.ts                  # wire AuthModule, UsersModule, EmailModule, guards
└── test/
    ├── unit/                          # token, password, guards, rbac, stubs
    ├── integration/                   # register→verify→login→refresh→logout, reset, google
    └── contract/                      # endpoint envelope shapes

web/
├── src/
│   ├── app/[locale]/(public)/(auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── verify-email/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── app/[locale]/(app)/
│   │   ├── onboarding/page.tsx        # multi-step wizard (resumable)
│   │   └── profile/page.tsx           # view/edit profile + sessions + delete account
│   ├── features/auth/
│   │   ├── api/                        # React Query hooks: useLogin, useRegister, useMe, ...
│   │   ├── components/                 # AuthForm fields, OnboardingStep, SessionList
│   │   └── schemas/                    # Zod form schemas (shared shapes with backend)
│   ├── stores/session-store.ts         # REPLACE skeleton with real auth state
│   ├── lib/api/client.ts               # keep refresh seam; wire real /auth/refresh + cookies
│   ├── middleware.ts                   # add auth-aware route protection alongside next-intl
│   └── messages/{en,ar}.json           # auth/onboarding/profile namespaces
└── tests/                              # auth screens: unit + a11y
```

**Structure Decision**: Web application (Option 2), realized as the existing two packages
`api/` (NestJS) and `web/` (Next.js). Milestone 3 adds cohesive `auth`, `users`, and `email`
modules to `api/` and an `features/auth` slice plus `(auth)` route group to `web/`, extending —
never duplicating — the Milestone 1/2 foundations (session store, API client refresh seam,
i18n, design-system components, Prisma schema, Context Engine profile source).

## Phase 0 — Research

See [research.md](./research.md). Eleven decisions resolve every ambiguity, most importantly
**R1: custom NestJS JWT auth (not Supabase Auth)** to honor the constitution and the existing
`/auth/*` contracts. Others cover password hashing (argon2id), token strategy & storage
(access JWT + hashed rotating refresh in `sessions`, cookie delivery), session revocation
(DB + Redis denylist), verification/reset tokens (opaque, hashed, single-use, TTL), email
delivery (pluggable `EmailService`, stub default), Google OAuth + account-linking policy, RBAC
(guard + `@Roles`, role in JWT), onboarding data storage (additive `users` columns + arrays),
rate limiting (`@nestjs/throttler`), and the testing strategy.

## Phase 1 — Design & Contracts

- **Data model**: [data-model.md](./data-model.md) — `users` extended with `passwordHash`,
  `role`, `emailVerified`, `preferredLanguage`, `fitnessLevel`, `experienceLevel`,
  `equipment[]`, `workoutDays[]`, `dietaryPreferences[]`, `allergies[]`, `injuries[]`,
  `onboardingCompletedAt`; new `sessions`, `social_identities`, `auth_tokens` tables. All
  migrations additive/nullable to preserve Milestone 2 seed and Context Engine compatibility.
- **Contracts**:
  - [contracts/auth-endpoints.md](./contracts/auth-endpoints.md) — register, login, refresh,
    logout, logout-all, verify-email, resend-verification, forgot-password, reset-password,
    Google start/callback, sessions list/revoke; all in the `{ success, data }` / `{ success,
    error }` envelope used by Milestone 1's API client.
  - [contracts/user-endpoints.md](./contracts/user-endpoints.md) — `GET/PUT /users/me`,
    `GET/PUT /users/me/onboarding`, `DELETE /users/me` (account deletion + AI-memory cleanup).
  - [contracts/rbac.md](./contracts/rbac.md) — roles, guard/decorator behavior, admin endpoint
    enforcement.
  - [contracts/frontend-auth.md](./contracts/frontend-auth.md) — route groups, middleware
    protection, auth store, React Query hooks, cookie/refresh handling, screen states.
- **Quickstart**: [quickstart.md](./quickstart.md) — env vars, migrations, admin seed, and six
  validation scenarios mapped to the spec's success criteria.

**Post-Design Constitution Re-check**: PASS. No AI mediation involved (only feeds the Context
Engine); design-system + i18n + accessibility obligations are captured per screen; approved
stack only; additive migrations keep Milestone 2 green. Complexity Tracking remains empty.

## Complexity Tracking

No constitution violations. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| — | — | — |
