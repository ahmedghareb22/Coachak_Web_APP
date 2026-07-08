cd ---
description: "Task list for Authentication & User Management (Milestone 3)"
---

# Tasks: Authentication & User Management (Milestone 3)

**Input**: Design documents from `/specs/003-authentication-user-management/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included. The spec's success criteria (SC-002 route protection, SC-003 refresh/
revocation, SC-004 RBAC, SC-006 anti-enumeration, SC-007 no secret leakage, SC-009 rate
limiting) are only provable with automated tests, and the constitution makes tests a merge gate.

---

## HOW TO USE THIS FILE (read first — written for a fast/low-cost model)

Follow these rules for **every** task. They remove ambiguity so you never have to guess:

1. **Work top to bottom.** Do tasks in ID order (T001, T002, …) unless intentionally
   parallelizing `[P]` tasks. Do not start a phase until the previous phase's **Checkpoint**
   passes.
2. **Two packages, already scaffolded from Milestones 1–2. Do not recreate them.** A task that
   starts with "Backend:" or gives a path like `src/auth/...` means `api/<path>` (the existing
   NestJS app). A task that starts with "Frontend:" or gives a path like
   `app/[locale]/...`/`src/...` under `web` means `web/<path>` (the existing Next.js app). Never
   put backend code in `web/` or frontend code in `api/`.
3. **Never return or log a password, password hash, refresh token, verification token, or reset
   token.** Only their **hashes** live in the database; only the **access token** appears in
   response bodies. If you find yourself about to `return user.passwordHash` or
   `console.log(rawRefreshToken)` outside the one cookie-setting call, STOP.
4. **The refresh token is a cookie, never JSON.** It is set with `res.cookie(...)` using
   `httpOnly: true`. The frontend NEVER reads it and NEVER stores it in `localStorage`. The
   access token lives in memory only (the Zustand session store), also never `localStorage`.
5. **The server is the only source of truth for validation and authorization.** Every backend
   endpoint MUST re-validate with the Zod schemas in `src/auth/schemas/` /
   `src/users/schemas/` even though the frontend also validates with matching schemas.
6. **Reuse existing Milestone 1/2 infrastructure — do not rebuild it.** `PrismaService`,
   `RedisService`, the `{success,data}`/`{success,error}` envelope, the Pino logger with
   redaction, and `api/src/config/env.ts` all already exist. Extend them; do not duplicate them.
7. **Stay out of `src/ai/` except the one explicitly listed profile-source edit.** This
   milestone produces data the AI platform reads — it does not add AI calls. If a task ever
   seems to need a prompt, a model call, or a new AI schema, STOP and re-read the spec; that
   does not belong in Milestone 3.
8. **All Prisma migrations in this milestone are additive.** Never drop or rename an existing
   `users` column, and never change an existing column's type. Only add nullable/defaulted
   columns and new tables. Milestone 2's seed data and Context Engine must keep working.
9. **Copy exact shapes from `contracts/*.md`.** Endpoint paths, request/response bodies, and
   error codes in this file are summarized for brevity — when a task says "per
   `contracts/auth-endpoints.md`", open that file and match it exactly.
10. **Package manager is `npm`.** Do not invent dependency versions — install with
    `npm install <pkg>` and let the lockfile pin the version.
11. **Google login is optional locally.** If `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are
    empty (the local default), the Google endpoints must fail gracefully with a typed
    `OAUTH_FAILED` error instead of crashing — never make the whole app fail to boot because
    Google isn't configured.
12. **After each task**, run the "Done check" listed in the task. After each phase, run:
    `cd api && npm run typecheck && npm run lint` and, for frontend tasks,
    `cd web && npm run typecheck && npm run lint`.
13. **Every new screen must be bilingual (Arabic + English), RTL-correct, accessible (0
    `jest-axe` violations), and built only from existing shadcn/ui primitives and design
    tokens** — per constitution Principles I, II, V. No hardcoded UI strings; add keys to
    `web/src/messages/en.json` AND `web/src/messages/ar.json` together, every time.

**Format of each task**: `- [ ] [ID] [P?] [Story?] Description` — `[P]` = safe to run in
parallel (different file, no unfinished dependency).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies and create the folder skeleton for both packages. No auth
behavior yet.

- [x] T001 Backend: install auth dependencies. Run in `api/`:
  `npm install @nestjs/jwt @nestjs/passport passport passport-jwt passport-google-oauth20 argon2 @nestjs/throttler cookie-parser nodemailer`
  then
  `npm install -D @types/passport-jwt @types/passport-google-oauth20 @types/cookie-parser @types/nodemailer`.
  **Done check**: all packages appear in `api/package.json` under the correct dependency section.

- [x] T002 [P] Frontend: install form dependencies. Run in `web/`:
  `npm install react-hook-form @hookform/resolvers`.
  **Done check**: both packages appear in `web/package.json` dependencies.

- [x] T003 [P] Backend: create the folder structure (empty folders, add a `.gitkeep` where
  needed) exactly as in `plan.md` → "Source Code": `src/auth/strategies`, `src/auth/guards`,
  `src/auth/decorators`, `src/auth/schemas`, `src/users/schemas`, `src/email/providers`,
  `src/common/validation`, `src/admin`. **Done check**: all directories exist under `api/`.

- [x] T004 [P] Frontend: create the folder structure: `src/features/auth/api`,
  `src/features/auth/components`, `src/features/auth/schemas`,
  `src/app/[locale]/(public)/(auth)/login`, `.../register`, `.../verify-email`,
  `.../forgot-password`, `.../reset-password`, `.../google-callback`,
  `src/app/[locale]/(app)/onboarding`, `src/app/[locale]/(app)/profile`. **Done check**: all
  directories exist under `web/`.

- [x] T005 Extend `api/.env.example` (and copy the new keys into your local `api/.env`) with
  every variable from `quickstart.md` §1: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
  `JWT_ACCESS_TTL` (default `900`), `JWT_REFRESH_TTL` (default `2592000`),
  `AUTH_COOKIE_DOMAIN` (default `localhost`), `AUTH_COOKIE_SECURE` (default `false`),
  `ARGON2_MEMORY_COST` (default `19456`), `ARGON2_TIME_COST` (default `2`), `EMAIL_PROVIDER`
  (default `stub`), `EMAIL_FROM` (default `no-reply@coachak.app`), `GOOGLE_CLIENT_ID` (default
  empty), `GOOGLE_CLIENT_SECRET` (default empty), `GOOGLE_CALLBACK_URL` (default
  `http://localhost:3001/api/v1/auth/google/callback`), `EMAIL_VERIFICATION_TTL` (default
  `86400`), `PASSWORD_RESET_TTL` (default `3600`), `WEB_APP_URL` (default
  `http://localhost:3000`). **Done check**: `.env.example` lists all 15 new keys with one-line
  comments; `.env` has real (dev-safe) values.

- [x] T006 Extend the Zod schema in `api/src/config/env.ts` to parse every key from T005 (all
  with the same defaults — this environment must boot with zero required secrets so local dev
  and CI never fail to start). Use `z.coerce.number()` for the TTL/cost values and
  `z.coerce.boolean()` for `AUTH_COOKIE_SECURE`. Add all new keys to the exported `env` object.
  **Done check**: `cd api && npm run typecheck` passes; importing `env` resolves all 15 new
  keys with defaults when only Milestone 2's `.env` values are set.

**Checkpoint 1**: Both packages have their new dependencies and empty folder skeletons; `env.ts`
type-checks with all Milestone 3 variables.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Schema migration, shared error/validation plumbing, password/token utilities, the
email abstraction, and the seed update every user story depends on.

**⚠️ No user story work may begin until this phase is complete.**

- [x] T007 Backend: extend the `User` model in `api/prisma/schema.prisma` with the new columns
  from `data-model.md` §1 (append inside the existing `model User { ... }` block, do not touch
  existing fields):

  ```prisma
    passwordHash           String?   @map("password_hash")
    role                   String    @default("user")
    emailVerified          Boolean   @default(false) @map("email_verified")
    preferredLanguage      String?   @map("preferred_language")
    fitnessLevel           String?   @map("fitness_level")
    experienceLevel        String?   @map("experience_level")
    equipment              String[]  @default([])
    workoutDays            String[]  @map("workout_days") @default([])
    dietaryPreferences     String[]  @map("dietary_preferences") @default([])
    allergies              String[]  @default([])
    injuries               String[]  @default([])
    onboardingCompletedAt  DateTime? @map("onboarding_completed_at")
    updatedAt              DateTime? @updatedAt @map("updated_at")

    sessions          Session[]
    socialIdentities  SocialIdentity[]
    authTokens        AuthToken[]
  ```

  **Done check**: `npx prisma format` (run in `api/`) succeeds with no errors.

- [x] T008 Backend: append the three new models to the SAME `api/prisma/schema.prisma` (after
  the `User` model), copied EXACTLY from `data-model.md` §2–4:

  ```prisma
  model Session {
    id               String    @id @default(uuid()) @db.Uuid
    userId           String    @map("user_id") @db.Uuid
    refreshTokenHash String    @map("refresh_token_hash")
    userAgent        String?   @map("user_agent")
    ipAddress        String?   @map("ip_address")
    createdAt        DateTime  @default(now()) @map("created_at")
    lastUsedAt       DateTime  @default(now()) @map("last_used_at")
    expiresAt        DateTime  @map("expires_at")
    revokedAt        DateTime? @map("revoked_at")
    replacedById     String?   @map("replaced_by_id") @db.Uuid

    user User @relation(fields: [userId], references: [id], onDelete: Cascade)

    @@index([userId], map: "idx_sessions_user")
    @@map("sessions")
  }

  model SocialIdentity {
    id                String   @id @default(uuid()) @db.Uuid
    userId            String   @map("user_id") @db.Uuid
    provider          String
    providerAccountId String   @map("provider_account_id")
    email             String?
    createdAt         DateTime @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id], onDelete: Cascade)

    @@unique([provider, providerAccountId], map: "uq_social_provider_account")
    @@index([userId], map: "idx_social_identities_user")
    @@map("social_identities")
  }

  model AuthToken {
    id         String    @id @default(uuid()) @db.Uuid
    userId     String    @map("user_id") @db.Uuid
    type       String
    tokenHash  String    @map("token_hash")
    expiresAt  DateTime  @map("expires_at")
    consumedAt DateTime? @map("consumed_at")
    createdAt  DateTime  @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id], onDelete: Cascade)

    @@index([userId, type], map: "idx_auth_tokens_user_type")
    @@map("auth_tokens")
  }
  ```

  **Done check**: `npx prisma format` still succeeds; all three models appear in the schema.

- [x] T009 Backend: generate and apply the migration. Run in `api/`:
  `npx prisma migrate dev --name auth_user_management`. **Done check**: `npx prisma studio` (or
  `\dt` in psql) shows `sessions`, `social_identities`, `auth_tokens`, and `users` now has the
  new columns; the 12 Milestone 2 tables are untouched.

- [x] T010 Backend: regenerate the Prisma Client. Run `npx prisma generate` in `api/`. **Done
  check**: `PrismaService`'s type for `prisma.session`, `prisma.socialIdentity`,
  `prisma.authToken` resolves in your editor/`tsc`.

- [x] T011 [P] Backend: create `src/common/errors/auth-error.ts`: an `AuthErrorCode` union —
  `'EMAIL_TAKEN' | 'INVALID_CREDENTIALS' | 'EMAIL_NOT_VERIFIED' | 'UNAUTHORIZED' | 'FORBIDDEN' |
  'INVALID_TOKEN' | 'TOKEN_EXPIRED' | 'TOKEN_CONSUMED' | 'RATE_LIMITED' | 'VALIDATION_ERROR' |
  'OAUTH_FAILED'` — and an `AuthError extends Error` class storing `code: AuthErrorCode` and a
  friendly `message`. It MUST NOT accept or store a password, hash, or raw token in its
  message. **Done check**: `new AuthError('INVALID_CREDENTIALS', 'wrong email or password')`
  type-checks and `.code` narrows to `AuthErrorCode`.

- [x] T012 [P] Backend: create `src/common/errors/auth-exception.filter.ts`: a Nest
  `@Catch(AuthError)` exception filter returning `{ success: false, error: { code, message } }`
  with status mapping: `EMAIL_TAKEN`→409, `INVALID_CREDENTIALS`→401, `EMAIL_NOT_VERIFIED`→403,
  `UNAUTHORIZED`→401, `FORBIDDEN`→403, `INVALID_TOKEN`/`TOKEN_EXPIRED`/`TOKEN_CONSUMED`→400,
  `RATE_LIMITED`→429, `VALIDATION_ERROR`→422, `OAUTH_FAILED`→400. **Done check**: throwing an
  `AuthError('INVALID_CREDENTIALS', ...)` from a throwaway controller returns 401 with the exact
  envelope.

- [x] T013 Backend: register the new filter alongside the existing one. In
  `src/app.module.ts`, add a second `{ provide: APP_FILTER, useClass: AuthExceptionFilter }`
  entry to `providers` (Nest supports multiple `APP_FILTER`s — each `@Catch()` only handles its
  own error type, so `AiExceptionFilter` from Milestone 2 keeps working unchanged). **Done
  check**: `npm run start:dev` boots with no DI errors; both `AiError` and `AuthError` throws
  are handled correctly by their own filter.

- [x] T014 [P] Backend: create `src/common/validation/zod-validation.pipe.ts`: a generic
  `ZodValidationPipe implements PipeTransform` whose constructor takes a `ZodType`, and whose
  `transform(value)` calls `schema.safeParse(value)`; on failure, throw
  `new AuthError('VALIDATION_ERROR', <joined, human-readable field errors>)`; on success, return
  `result.data`. This is needed because the global `ValidationPipe` from Milestone 2's
  `main.ts` only understands `class-validator` DTOs, not the Zod schemas this milestone uses —
  every auth/user controller method below applies `new ZodValidationPipe(SomeSchema)` explicitly
  to its `@Body()`/`@Query()` parameter. **Done check**: a bad payload against a sample schema
  throws `AuthError('VALIDATION_ERROR', ...)`; a good payload passes through unchanged.

- [x] T015 [P] Backend: create `src/auth/password.service.ts` (`PasswordService`):
  `async hash(plain: string): Promise<string>` using `argon2.hash(plain, { type:
  argon2.argon2id, memoryCost: env.ARGON2_MEMORY_COST, timeCost: env.ARGON2_TIME_COST })`;
  `async verify(hash: string, plain: string): Promise<boolean>` using `argon2.verify(hash,
  plain)` (return `false` instead of throwing if `hash` is falsy/malformed); and
  `isStrongEnough(password: string): boolean` requiring length ≥ 8 and rejecting a small
  denylist (`['password', '12345678', 'qwertyui', '11111111']`, case-insensitive). **Done
  check**: `hash()` then `verify(hash, samePlain)` → `true`; `verify(hash, wrongPlain)` →
  `false`; `isStrongEnough('short')` → `false`.

- [x] T016 [P] Backend: create `src/auth/token-hash.util.ts`: `generateOpaqueToken(bytes = 32):
  string` using `crypto.randomBytes(bytes).toString('hex')`, and `hashToken(raw: string):
  string` using `crypto.createHash('sha256').update(raw).digest('hex')` (import from
  `node:crypto`). These are used for refresh tokens and verification/reset tokens alike — the
  raw value is only ever shown once (in a cookie or an emailed link); only the hash is
  persisted. **Done check**: `hashToken(x)` is deterministic (same input → same output);
  `generateOpaqueToken()` produces a different value on each call.

- [x] T017 [P] Backend: create `src/auth/schemas/auth.schema.ts` with Zod schemas matching
  `data-model.md` §6: `RegisterSchema = z.object({ email: z.string().email().toLowerCase(),
  password: z.string().min(8), fullName: z.string().min(1).max(100) })`,
  `LoginSchema = z.object({ email: z.string().email().toLowerCase(), password: z.string().min(1)
  })`, `ForgotPasswordSchema = z.object({ email: z.string().email().toLowerCase() })`,
  `ResetPasswordSchema = z.object({ token: z.string().min(1), password: z.string().min(8) })`,
  `VerifyEmailSchema = z.object({ token: z.string().min(1) })`,
  `ResendVerificationSchema = z.object({ email: z.string().email().toLowerCase() })`. Export the
  inferred TypeScript types too (`RegisterDto`, `LoginDto`, etc.) via `z.infer<typeof X>`. **Done
  check**: file type-checks; each schema rejects an empty object.

- [x] T018 [P] Backend: create `src/users/schemas/user.schema.ts`:
  `UpdateProfileSchema = z.object({ fullName: z.string().min(1).max(100).optional(), age:
  z.number().int().min(13).max(120).optional(), gender: z.string().optional(), heightCm:
  z.number().int().min(50).max(260).optional(), weightKg: z.number().min(20).max(400).optional(),
  goal: z.string().optional(), activityLevel: z.string().optional(), fitnessLevel:
  z.string().optional(), preferredLanguage: z.enum(['ar', 'en']).optional() })` (every field
  `.optional()` since it's a partial update — never require fields the user isn't changing), and
  `UpdateOnboardingSchema = z.object({ goal: z.string().optional(), experienceLevel:
  z.string().optional(), equipment: z.array(z.string()).optional(), workoutDays:
  z.array(z.string()).optional(), dietaryPreferences: z.array(z.string()).optional(), allergies:
  z.array(z.string()).optional(), injuries: z.array(z.string()).optional() })`. Neither schema
  MUST ever include a `role` field (mass-assignment guard for FR-024/025). **Done check**: both
  type-check; passing `{ role: 'admin' }` to either is simply ignored (stripped) because Zod
  object schemas without `.passthrough()` drop unknown keys by default.

- [x] T019 Backend: create the email abstraction (three files):
  - `src/email/email.service.ts` (`EmailService`): constructed with the active provider chosen
    from `env.EMAIL_PROVIDER` (`'stub'` default → `StubEmailProvider`, `'smtp'` →
    `SmtpEmailProvider`); exposes `async sendVerificationEmail(to: string, link: string, locale:
    'ar'|'en'): Promise<void>` and `async sendPasswordResetEmail(to: string, link: string,
    locale: 'ar'|'en'): Promise<void>`, both delegating to `this.active`.
  - `src/email/providers/stub.provider.ts` (`StubEmailProvider`): both methods just log
    (via Nest's `Logger`, not `console.log`) a line like
    `[stub-email] verification link for user@example.com: <link>` — this is how you complete
    flows in local dev/CI without a real inbox.
  - `src/email/providers/smtp.provider.ts` (`SmtpEmailProvider`): uses `nodemailer` with SMTP
    settings read from `env` (reuse `EMAIL_FROM`; add `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/
    `SMTP_PASS` to `env.ts` from T006 as optional strings defaulting to `''` if you didn't
    already) to send a plain, localized (ar/en) HTML email with the link.
  - `src/email/email.module.ts` (`@Global()` `EmailModule`) providing/exporting `EmailService`.
  **Done check**: with `EMAIL_PROVIDER=stub` (the default), calling `sendVerificationEmail(...)`
  logs the link and resolves without needing any network access or credentials.

- [x] T020 Backend: extend `api/prisma/seed/seed.ts` (created in Milestone 2) so the two
  existing seed users are also valid auth accounts, and print their test credentials:
  - `richUser`: set `passwordHash` to `await argon2.hash('CoachakDemo123!', { type:
    argon2.argon2id })`, `role: 'admin'`, `emailVerified: true`, `preferredLanguage: 'ar'`,
    `onboardingCompletedAt: new Date()`, plus sample values for `fitnessLevel`,
    `experienceLevel`, `equipment`, `workoutDays`, `dietaryPreferences`, `allergies`, `injuries`
    (non-empty, so this user demonstrates a fully onboarded profile).
  - `coldStartUser`: set `passwordHash` to `await argon2.hash('CoachakDemo123!', { type:
    argon2.argon2id })`, `role: 'user'`, `emailVerified: true`, leave `onboardingCompletedAt`
    `null` and the onboarding arrays empty (demonstrates the resumable/cold-start case).
  - At the end of the script, `console.log` both emails and the shared password
    `CoachakDemo123!` so a developer can log in manually. **Done check**: `npm run db:seed`
    (after `npx prisma generate`) runs without error; logging in as `richUser`'s email with
    `CoachakDemo123!` (once T024-T033 exist) succeeds and returns `role: 'admin'`.

- [x] T021 [P] Backend: extend `src/ai/context/sources/profile.source.ts` (Milestone 2 file) to
  additionally return the new fields — append to the returned object:
  `fitnessLevel: user.fitnessLevel, experienceLevel: user.experienceLevel, equipment:
  user.equipment, workoutDays: user.workoutDays, dietaryPreferences: user.dietaryPreferences,
  allergies: user.allergies, injuries: user.injuries, preferredLanguage:
  user.preferredLanguage`. This is purely additive — do not remove or rename any existing
  returned field, and do not touch any other file under `src/ai/`. **Done check**: Milestone 2's
  `test/unit/context-engine.spec.ts` and `test/integration/context-engine.integration.spec.ts`
  still pass unchanged (`cd api && npm run test:unit && npm run test:integration`).

- [x] T022 Backend: update `src/main.ts`: add `app.use(cookieParser())` (import `cookieParser`
  from `'cookie-parser'`) before the `ValidationPipe` setup, and tighten the Milestone 2
  dev-permissive CORS call to
  `app.enableCors({ origin: env.WEB_APP_URL, credentials: true })`. **Done check**:
  `npm run start:dev` boots; a request from the configured `WEB_APP_URL` origin with
  `credentials: true` succeeds; cookies sent by the client are readable via `req.cookies` in a
  controller.

- [x] T023 Backend: register global rate limiting. In `src/app.module.ts`, import
  `ThrottlerModule` from `@nestjs/throttler` and add
  `ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }])` to `imports` (a generous global
  default — specific auth endpoints override it with a tighter `@Throttle(...)` decorator in
  Phase 3). Also add `{ provide: APP_GUARD, useClass: ThrottlerGuard }` to `providers`. **Done
  check**: `npm run start:dev` boots with no DI errors; hammering any endpoint 21+ times within
  60s from the same IP returns `429`.

**Checkpoint 2**: Migration applied (3 new tables + 12 new `users` columns); `AuthError`/
`ZodValidationPipe`/`PasswordService`/token-hash util/`EmailService` all compile and have
passing done-checks; seed produces two auth-ready users; Milestone 2's Context Engine tests
still pass; `cd api && npm run typecheck && npm run lint` pass.

---

## Phase 3: User Story 1 — Register, Verify, and Sign In with Email (Priority: P1) 🎯 MVP

**Goal**: A person can create an account, verify their email, and sign in, receiving a real
authenticated session (access token + refresh cookie).

**Independent Test**: Register a new account via the API; find the verification link in the API
logs (Stub email provider); verify it; log in; confirm you receive an access token and a
`Set-Cookie` refresh cookie; confirm wrong credentials are rejected without revealing which
field was wrong. On the frontend: the same flow works end-to-end through the login/register/
verify-email screens in both Arabic and English.

- [x] T024 [US1] Backend: create `src/auth/token.service.ts` (`TokenService`), a thin wrapper
  around `@nestjs/jwt`'s `JwtService`: `signAccessToken(payload: { sub: string; role: string;
  sid: string }): string` calling `jwtService.sign(payload)` (the module's default secret/TTL,
  configured in T028, already point at `JWT_ACCESS_SECRET`/`JWT_ACCESS_TTL`), and
  `verifyAccessToken(token: string): { sub: string; role: string; sid: string }` calling
  `jwtService.verify(token)` (let it throw on invalid/expired — callers/guards catch it). **Done
  check**: `signAccessToken` then `verifyAccessToken` round-trips the same payload.

- [x] T025 [US1] Backend: create `src/auth/session.service.ts` (`SessionService`), depending on
  `PrismaService`, `RedisService`, and the token-hash util (T016):
  - `async createSession(userId: string, meta?: { userAgent?: string; ipAddress?: string }):
    Promise<{ sessionId: string; rawRefreshToken: string }>` — generate a raw token, hash it,
    insert a `Session` row with `expiresAt = now + env.JWT_REFRESH_TTL seconds`, return both the
    row's `id` and the raw token (the raw value is returned exactly once, to be set as a
    cookie).
  - `async rotateSession(rawRefreshToken: string): Promise<{ sessionId: string; userId: string;
    role: string; rawRefreshToken: string }>` — hash the incoming token, find the `Session` row
    by `refreshTokenHash` equality; if not found → `throw new AuthError('INVALID_TOKEN', ...)`;
    if `revokedAt` is set or `expiresAt < now` → `throw new AuthError('TOKEN_EXPIRED', ...)`; if
    `replacedById` is already set (this hash was already rotated once — **reuse detected**) →
    call `revokeAllSessions(session.userId)` and `throw new AuthError('INVALID_TOKEN', 'session
    reuse detected')`; otherwise create a new session row for the same user (same pattern as
    `createSession`), set the OLD row's `replacedById` to the new row's id, and return the new
    session's id + raw token + the user's current `role` (join/fetch the user for `role`).
  - `async revokeSession(sessionId: string): Promise<void>` — set `revokedAt = now()` on that
    row, and `await redis.setJson('session:revoked:' + sessionId, true, <seconds remaining in
    JWT_ACCESS_TTL>)` (the denylist).
  - `async revokeAllSessions(userId: string): Promise<void>` — set `revokedAt = now()` on every
    non-revoked session for that user, and denylist each of their ids the same way.
  - `async isDenylisted(sessionId: string): Promise<boolean>` — `Boolean(await
    redis.getJson('session:revoked:' + sessionId))`.
  - `async listSessions(userId: string): Promise<SessionView[]>` — return non-revoked,
    non-expired sessions as `{ id, userAgent, ipAddress, createdAt, lastUsedAt, expiresAt }`
    (never `refreshTokenHash`).
  **Done check**: create → rotate once succeeds and returns a new token; rotating the SAME old
  (already-replaced) raw token a second time throws `INVALID_TOKEN` and leaves the user with
  zero active sessions (reuse detection).

- [x] T026 [US1] Backend: create `src/auth/auth.service.ts` (`AuthService`), depending on
  `PrismaService`, `PasswordService`, `TokenService`, `SessionService`, `EmailService`:
  - `async register(dto: RegisterDto): Promise<{ userId: string }>` — look up by
    `email` (case-insensitive, already lowercased by the schema); if a user already exists,
    **do not create a duplicate and do not throw** — behave exactly as the success path below but
    skip the insert (anti-enumeration, FR-004/SC-006); otherwise `passwordService.isStrongEnough`
    check (throw `VALIDATION_ERROR` if weak), hash the password, create the `User` row
    (`role: 'user'`, `emailVerified: false`), generate + hash a verification token, insert an
    `AuthToken` row (`type: 'email_verification'`, `expiresAt: now + env.EMAIL_VERIFICATION_TTL
    seconds`), and call `emailService.sendVerificationEmail(email, <link with raw token>,
    locale)`. Always return `{ userId }` (a real id if created, or the existing user's id if not
    — never reveal which case happened to the caller in a way that differs observably... in
    practice: this response field is not shown to the end user in the UI, only used
    internally/for tests, so returning the real id either way is fine).
  - `async login(dto: LoginDto, meta): Promise<{ accessToken: string; expiresIn: number;
    rawRefreshToken: string; user: {...} }>` — find by email; if not found OR `passwordHash` is
    null (Google-only account) → `throw new AuthError('INVALID_CREDENTIALS', 'incorrect email or
    password')`; verify password, same generic error on mismatch; if `!emailVerified` →
    `throw new AuthError('EMAIL_NOT_VERIFIED', ...)`; else `sessionService.createSession(user.id,
    meta)`, `tokenService.signAccessToken({ sub: user.id, role: user.role, sid: sessionId })`,
    return the access token, `expiresIn: env.JWT_ACCESS_TTL`, the raw refresh token (for the
    controller to set as a cookie), and a safe `user` view (`id, email, fullName, role,
    onboardingCompleted: Boolean(user.onboardingCompletedAt)`).
  - `async verifyEmail(dto: VerifyEmailDto): Promise<void>` — hash the incoming token, find a
    matching, unconsumed, unexpired `AuthToken` of type `email_verification`; if none →
    `throw new AuthError('INVALID_TOKEN', ...)` (or `TOKEN_EXPIRED`/`TOKEN_CONSUMED` if you can
    distinguish cheaply); else set `consumedAt = now()` on the token and `emailVerified = true`
    on the user.
  - `async resendVerification(dto: ResendVerificationDto): Promise<void>` — uniform behavior
    regardless of whether the account exists or is already verified: if it exists and is
    unverified, issue a fresh token + send the email; otherwise do nothing — never throw, never
    reveal state.
  **Done check**: registering twice with the same email does not create two `User` rows;
  logging in before verification throws `EMAIL_NOT_VERIFIED`; after `verifyEmail`, login
  succeeds and returns a token + cookie material.

- [x] T027 [US1] Backend: create `src/auth/strategies/jwt.strategy.ts`
  (`JwtStrategy extends PassportStrategy(Strategy, 'jwt')`), constructed with
  `jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken()`, `secretOrKey:
  env.JWT_ACCESS_SECRET`, `ignoreExpiration: false`. Its `async validate(payload: { sub, role,
  sid })` method MUST call `sessionService.isDenylisted(payload.sid)` and, if `true`,
  `throw new UnauthorizedException()`; otherwise return `{ id: payload.sub, role: payload.role,
  sessionId: payload.sid }` (this becomes `request.user`). **Done check**: a token whose session
  was revoked is rejected even before its JWT expiry elapses.

- [x] T028 [US1] Backend: create two decorators:
  - `src/auth/decorators/public.decorator.ts`: `export const IS_PUBLIC_KEY = 'isPublic'; export
    const Public = () => SetMetadata(IS_PUBLIC_KEY, true);`.
  - `src/auth/decorators/current-user.decorator.ts`: `export const CurrentUser =
    createParamDecorator((_, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest().user)` (typed to return `{ id, role, sessionId }`).
  **Done check**: both type-check and are importable.

- [x] T029 [US1] Backend: create `src/auth/guards/jwt-auth.guard.ts`
  (`JwtAuthGuard extends AuthGuard('jwt')`), overriding `canActivate(context)` to first check
  `this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(),
  context.getClass()])` — if `true`, return `true` immediately (skip auth); otherwise delegate
  to `super.canActivate(context)`. Inject `Reflector` in the constructor. **Done check**: a
  route decorated `@Public()` is reachable with no token; any other route without a token
  returns 401.

- [x] T030 [US1] Backend: create `src/auth/auth.controller.ts` (`@Controller('auth')`) with
  these four routes for this story (more routes are added by later phases in the SAME file —
  do not create a second controller):
  - `@Public() @Post('register')` — body validated with `new
    ZodValidationPipe(RegisterSchema)`; calls `authService.register`; returns
    `{ success: true, data: { userId, verificationRequired: true } }`, status 201.
  - `@Public() @Post('login')` — body validated with `new ZodValidationPipe(LoginSchema)`;
    calls `authService.login(dto, { userAgent: req.headers['user-agent'], ipAddress: req.ip })`;
    sets the refresh cookie: `res.cookie('refreshToken', rawRefreshToken, { httpOnly: true,
    secure: env.AUTH_COOKIE_SECURE, sameSite: 'lax', domain: env.AUTH_COOKIE_DOMAIN, path:
    '/api/v1/auth', maxAge: env.JWT_REFRESH_TTL * 1000 })`; returns
    `{ success: true, data: { accessToken, expiresIn, user } }`.
  - `@Public() @Post('verify-email')` — body validated with `new
    ZodValidationPipe(VerifyEmailSchema)`; calls `authService.verifyEmail`; returns
    `{ success: true, data: { verified: true } }`.
  - `@Public() @Post('resend-verification')` — body validated with `new
    ZodValidationPipe(ResendVerificationSchema)`; calls `authService.resendVerification`;
    always returns `{ success: true, data: { sent: true } }`.
  Use `@Req()`/`@Res({ passthrough: true })` from `express` where you need raw request/response
  access for cookies/headers. **Done check**: all four endpoints behave per
  `contracts/auth-endpoints.md`.

- [x] T031 [US1] Backend: create `src/auth/auth.module.ts` (`AuthModule`): import
  `PassportModule`, `JwtModule.registerAsync({ useFactory: () => ({ secret:
  env.JWT_ACCESS_SECRET, signOptions: { expiresIn: env.JWT_ACCESS_TTL } }) })`; declare
  `providers: [PasswordService, TokenService, SessionService, AuthService, JwtStrategy]`;
  declare `controllers: [AuthController]`; `exports: [SessionService, AuthService,
  TokenService]` (needed by `UsersModule` for account deletion and by guards elsewhere). **Done
  check**: file type-checks with no circular-import errors.

- [x] T032 [US1] Backend: wire it up. In `src/app.module.ts`: import `AuthModule` and
  `EmailModule` (T019) into `imports`; add `{ provide: APP_GUARD, useClass: JwtAuthGuard }` to
  `providers` (this makes every endpoint in the whole app require auth by default — routes must
  opt out with `@Public()`, which you've already applied to the four routes in T030). **Done
  check**: `npm run start:dev` boots; calling `POST /api/v1/ai/diagnostic` from Milestone 2
  (not marked `@Public()`) now returns 401 without a token — this is expected and correct; if
  you need it reachable for manual smoke tests, that's fine to leave as 401 (real M2 callers
  will be updated to pass a token once the frontend integrates auth).

- [x] T033 [US1] Backend: apply tighter rate limits on the sensitive routes added in T030:
  add `@Throttle({ default: { limit: 5, ttl: 60000 } })` (from `@nestjs/throttler`) to
  `register`, `login`, and `resend-verification`. **Done check**: the 6th `POST /auth/login`
  attempt within 60 seconds from the same client returns 429 `RATE_LIMITED`.

- [x] T034 [US1] Backend: write unit tests in `test/unit/`:
  `password.service.spec.ts` (hash/verify round-trip, `isStrongEnough` true/false cases),
  `token-hash.util.spec.ts` (deterministic hash, unique tokens), and
  `session-rotation.spec.ts` (using a fake/mock Prisma: rotate-once succeeds; rotating the
  already-replaced token throws `INVALID_TOKEN` and revokes the chain). **Done check**:
  `npm run test:unit` passes all three files.

- [x] T035 [US1] Backend: write an integration test
  `test/integration/auth-register-login.integration.spec.ts` against the real Dockerized DB:
  register a brand-new email → confirm a `User` row exists with `emailVerified: false`; extract
  the verification token by querying `AuthToken` directly (no email inbox in tests) and hash-
  compare, or expose the raw token via a test-only hook/log; call `verify-email`; call `login` →
  expect 200 with an access token and a `Set-Cookie` header; call `login` again with a wrong
  password → expect 401 `INVALID_CREDENTIALS`; register the SAME email again → expect no second
  `User` row created (SC-006). **Done check**: `npm run test:integration` passes (requires
  `docker compose up -d`).

- [x] T036 [US1] Frontend: create `src/features/auth/schemas/auth-schemas.ts` mirroring the
  backend shapes from T017 with the SAME field names: `registerSchema`, `loginSchema` (Zod, for
  `react-hook-form`'s `zodResolver`). **Done check**: file type-checks; `registerSchema.parse`
  rejects a password shorter than 8 characters.

- [x] T037 [US1] Frontend: rewrite `src/stores/session-store.ts` — REMOVE the Milestone 1
  placeholder that defaulted to `'authenticated'`. New shape: `status: 'authenticated' |
  'unauthenticated' | 'unknown'` (default `'unknown'` until the app bootstraps), `accessToken:
  string | null`, `user: { id, email, fullName, role, onboardingCompleted } | null`,
  `redirectTo: string | null`, and actions `setAuthenticated(user, accessToken)`,
  `setUnauthenticated(redirectTo?)`, `updateUser(partial)` (for profile edits). Keep it a plain
  in-memory Zustand store — do NOT add `persist` middleware (the access token must not survive
  a hard refresh in storage; re-authentication happens via the httpOnly refresh cookie instead,
  see T038/T050). **Done check**: file type-checks; existing imports of `useSessionStore`
  elsewhere in `web/` (e.g. `route-guard.tsx`) still compile (you'll update their usages in
  Phase 4).

- [x] T038 [US1] Frontend: update `src/lib/api/client.ts`:
  - Set `withCredentials: true` on the `axios.create(...)` call (so the refresh cookie is sent).
  - In the request interceptor, read `useSessionStore.getState().accessToken` and, if present,
    set `config.headers['Authorization'] = 'Bearer ' + accessToken`.
  - In the response error interceptor's `UNAUTHORIZED` branch, replace the existing
    `await client.post('/auth/refresh')` call: on success, extract the new `accessToken` from
    the response and call `useSessionStore.getState().setAuthenticated(user ??
    useSessionStore.getState().user, accessToken)` before retrying the original request; on
    failure, keep the existing `setUnauthenticated()` call.
  **Done check**: `cd web && npm run typecheck` passes; the refresh retry path compiles.

- [x] T039 [US1] Frontend: create `src/features/auth/api/use-auth.ts` with React Query hooks:
  `useRegister()` (mutation → `POST /auth/register`), `useLogin()` (mutation → `POST
  /auth/login`, on success calls `useSessionStore.getState().setAuthenticated(data.user,
  data.accessToken)`), `useVerifyEmail()` (mutation → `POST /auth/verify-email`), `useMe()`
  (query → `GET /users/me`, `enabled` only when you explicitly trigger it — this hook is reused
  as the session-bootstrap query in Phase 4). **Done check**: file type-checks against
  `lib/api/client.ts` and `lib/api/types.ts`.

- [x] T040 [US1] Frontend: create the login page
  `src/app/[locale]/(public)/(auth)/login/page.tsx`: a client component using
  `react-hook-form` + `zodResolver(loginSchema)`, existing shadcn `Input`/`Button`/`Card`/label
  components, a link to `/register` and `/forgot-password`, reads a `?redirect=` search param
  and passes it through to post-login navigation, calls `useLogin()`, shows field-level errors
  and a toast (via `sonner`) on failure, and on success routes to `/onboarding` or the
  `redirect` target based on `data.user.onboardingCompleted`. Include loading (disabled button
  + spinner state), and error states. One primary action (Sign In). **Done check**: manual
  login against a seeded user (T020 credentials) succeeds and redirects correctly.

- [x] T041 [US1] Frontend: create the register page
  `src/app/[locale]/(public)/(auth)/register/page.tsx`: same pattern as T040 with
  `registerSchema`, fields `fullName`, `email`, `password` (with show/hide toggle), calls
  `useRegister()`, and on success shows an instructive success state ("check your email to
  verify your account") rather than redirecting immediately — no dead end, with a link back to
  `/login`. **Done check**: registering a brand-new email shows the verification-pending state.

- [x] T042 [US1] Frontend: create the verify-email page
  `src/app/[locale]/(public)/(auth)/verify-email/page.tsx`: reads a `?token=` search param, on
  mount calls `useVerifyEmail()` automatically, shows a loading state while pending, then a
  clear success state with a link to `/login`, or a friendly error + "resend verification" link
  on failure. **Done check**: visiting the link from the Stub email provider's logged output
  verifies the account.

- [x] T043 [US1] Add the `auth` namespace to BOTH `web/src/messages/en.json` and
  `web/src/messages/ar.json` with keys for every label/placeholder/button/error/success string
  used in T040–T042 (e.g. `auth.login.title`, `auth.login.emailLabel`, `auth.login.submit`,
  `auth.register.title`, `auth.register.success`, `auth.verifyEmail.pending`,
  `auth.verifyEmail.success`, `auth.errors.invalidCredentials`, `auth.errors.emailNotVerified`,
  etc.). Every string used in those three pages MUST come from this namespace — no inline
  literals. **Done check**: `grep` those three page files for quoted English text outside of
  `t(...)`/`className` — none found.

- [x] T044 [US1] Frontend: write unit tests (Vitest + Testing Library) for the login and
  register forms (`web/tests/`) covering validation errors and successful submission (mock the
  hooks), and an `a11y` test (`jest-axe`, 0 violations) for all three new pages in both `ar` and
  `en` locales. **Done check**: `cd web && npm run test:unit && npm run test:a11y` pass.

**Checkpoint 3 (MVP)**: A new user can register, verify via the Stub-logged link, and sign in
through both the API and the UI, in Arabic and English, receiving a real access token + refresh
cookie. `cd api && npm run typecheck && npm run lint` and `cd web && npm run typecheck && npm
run lint` all pass.

---

## Phase 4: User Story 2 — Session Persistence, Refresh, and Route Protection (Priority: P1)

**Goal**: Sessions refresh automatically and transparently; protected routes (frontend and
backend) are unreachable without a valid session; users can view and revoke their sessions.

**Independent Test**: Call a protected endpoint with no token → 401. Log in, call it → 200.
Force the access token to expire (or wait) → the frontend's existing interceptor refreshes
silently. Revoke a session → the next call with its (still unexpired) access token is rejected.

**Depends on**: US1 (auth module, guards, session store all exist).

- [x] T045 [US2] Backend: add to `src/auth/auth.controller.ts`:
  `@Public() @Post('refresh')` — reads `req.cookies.refreshToken` (if missing →
  `throw new AuthError('UNAUTHORIZED', 'no session')`), calls
  `sessionService.rotateSession(raw)`, signs a new access token via
  `tokenService.signAccessToken({ sub: userId, role, sid: newSessionId })`, sets the NEW refresh
  cookie (same options as login), and returns
  `{ success: true, data: { accessToken, expiresIn: env.JWT_ACCESS_TTL } }`. **Done check**:
  matches `contracts/auth-endpoints.md` §refresh exactly.

- [x] T046 [US2] Backend: add to the same controller (both require auth, i.e. no `@Public()`):
  `@Post('logout')` — calls `sessionService.revokeSession(currentUser.sessionId)` (via
  `@CurrentUser()`), clears the cookie with `res.clearCookie('refreshToken', { path:
  '/api/v1/auth' })`, returns `{ success: true, data: { loggedOut: true } }`. `@Post('logout-
  all')` — calls `sessionService.revokeAllSessions(currentUser.id)`, clears the cookie, returns
  `{ success: true, data: { revoked: <count> } }`. **Done check**: after `logout`, the
  previously-issued refresh cookie can no longer be rotated (`INVALID_TOKEN`/`TOKEN_EXPIRED`).

- [x] T047 [US2] Backend: add to the same controller: `@Get('sessions')` — returns
  `{ success: true, data: { sessions: await sessionService.listSessions(currentUser.id) } }`
  with each entry's `current: boolean` set by comparing to `currentUser.sessionId`.
  `@Delete('sessions/:id')` — look up the session, `throw new AuthError('FORBIDDEN', ...)` if
  its `userId` doesn't match `currentUser.id`, else `sessionService.revokeSession(id)` and
  return `{ success: true, data: { revoked: true } }`. **Done check**: matches
  `contracts/auth-endpoints.md` §sessions exactly; revoking another user's session id returns
  403.

- [x] T048 [US2] Backend: write an integration test
  `test/integration/auth-session-lifecycle.integration.spec.ts`: login → call a protected route
  with the access token → 200; call `refresh` → get a new access token + new cookie; replay the
  OLD (pre-refresh) refresh cookie against `refresh` again → expect `INVALID_TOKEN` (reuse
  detection) AND confirm a subsequent call to `sessions` for that user returns zero active
  sessions (whole chain revoked); separately, login again, call `logout`, then confirm the
  access token issued at login now fails on a protected route (denylist takes effect
  immediately, before its JWT expiry). Also assert calling ANY non-`@Public()` route with no
  `Authorization` header returns 401 (SC-002). **Done check**: `npm run test:integration`
  passes.

- [x] T049 [US2] Frontend: update `src/middleware.ts` to compose auth-awareness with the
  existing `next-intl` middleware: after resolving the locale, check for the presence of a
  `refreshToken` cookie on the incoming request. If the path (after stripping the locale
  segment) is under `/onboarding`, `/profile`, `/dashboard`, or any other `(app)` route AND the
  cookie is absent, redirect to `/{locale}/login?redirect={originalPath}`. If the path is
  `/login`, `/register`, `/forgot-password`, or `/reset-password` AND the cookie IS present,
  redirect to `/{locale}/dashboard`. Keep the existing `matcher` config. This is a coarse,
  cookie-presence check only — the real gate is the backend (T032, T045); do not try to verify
  the JWT inside the Edge middleware. **Done check**: visiting `/en/onboarding` with no cookie
  redirects to `/en/login?redirect=/en/onboarding`; visiting `/en/login` with a valid cookie
  redirects to `/en/dashboard`.

- [x] T050 [US2] Frontend: update `src/lib/auth/route-guard.tsx`: on mount, if
  `useSessionStore().status === 'unknown'`, call `useMe()` (T039); on success, call
  `setAuthenticated(data, null)` — wait, the access token isn't returned by `GET /users/me`, so
  instead: call `POST /auth/refresh` first (it only needs the cookie) to obtain a fresh access
  token + confirm the session is valid, THEN call `GET /users/me` with that token to populate
  `user`, then `setAuthenticated(user, accessToken)`; on failure (no valid cookie), call
  `setUnauthenticated()`. While `status === 'unknown'`, render a full-page skeleton (loading
  state) instead of `null`. Keep the existing redirect-on-`unauthenticated` effect. **Done
  check**: a hard page refresh on `/en/dashboard` with a valid refresh cookie re-establishes the
  session with no visible login flash beyond a brief skeleton.

- [x] T051 [US2] Frontend: create `src/features/auth/api/use-sessions.ts`:
  `useSessions()` (query → `GET /auth/sessions`) and `useRevokeSession()` (mutation → `DELETE
  /auth/sessions/:id`, invalidates the sessions query on success). **Done check**: file
  type-checks; hooks are ready for the Profile page (Phase 6) to consume.

- [x] T052 [US2] Frontend: add a sign-out action. Open `src/components/layout/header.tsx`,
  add a "Sign out" button/menu item (using an existing shadcn dropdown/menu + `LogOut` Lucide
  icon) that calls a new `useLogout()` hook (mutation → `POST /auth/logout`, then
  `useSessionStore.getState().setUnauthenticated()` and redirect to `/login`). Add `useLogout`
  to `src/features/auth/api/use-auth.ts`. **Done check**: clicking sign-out clears the session
  and redirects to the login screen.

- [x] T053 [US2] Frontend: write a unit test for the middleware redirect logic (extract the
  pure "should redirect" decision into a small testable helper function if the middleware
  itself is hard to unit test directly, e.g. `shouldRedirectToLogin(path, hasCookie)` /
  `shouldRedirectToApp(path, hasCookie)` in `src/lib/auth/route-rules.ts`, used by both
  `middleware.ts` and tests). **Done check**: `cd web && npm run test:unit` passes for both
  helper functions across representative paths.

**Checkpoint 4**: Protected backend routes reject missing/invalid/revoked tokens; refresh
rotates with reuse detection; the frontend transparently refreshes sessions and correctly
protects `(app)` routes while redirecting authenticated users away from `(auth)` routes.

---

## Phase 5: User Story 3 — Complete Onboarding for AI Personalization (Priority: P1)

**Goal**: A newly verified user is guided through onboarding; the answers persist and are
readable by the AI Context Engine; the user can resume if they leave partway through.

**Independent Test**: Complete onboarding via the API for a fresh user; confirm all fields
persist and `onboardingCompletedAt` is set; confirm the Context Engine's assembled context for
that user shows the new fields populated; save only some fields, reload the onboarding GET, and
confirm the partial answers are returned (resumable) and `onboardingCompletedAt` remains null.

**Depends on**: US1 (auth guard, current user), reuses T021 (context engine already extended).

- [x] T054 [US3] Backend: create `src/users/users.service.ts` (`UsersService`), depending on
  `PrismaService`: `async getOnboarding(userId: string)` — read the user's onboarding columns
  and return `{ goal, experienceLevel, equipment, workoutDays, dietaryPreferences, allergies,
  injuries, completed: Boolean(user.onboardingCompletedAt), missing: <array of required field
  names among ['goal','experienceLevel','workoutDays'] that are still null/empty> }`.
  `async updateOnboarding(userId: string, dto: UpdateOnboardingDto)` — `prisma.user.update`
  with only the provided fields (Prisma partial update — omit undefined keys); after saving,
  re-read the user and, if `goal`, `experienceLevel`, and `workoutDays` (non-empty array) are
  ALL now present AND `onboardingCompletedAt` is still null, set
  `onboardingCompletedAt: new Date()` in the same update (or a follow-up update); return the
  same shape as `getOnboarding`. **Done check**: saving `{ goal, experienceLevel, workoutDays:
  ['sun'] }` in one call sets `onboardingCompletedAt`; saving just `{ goal }` alone does not.

- [x] T055 [US3] Backend: create `src/users/users.controller.ts` (`@Controller('users')`) with:
  `@Get('me/onboarding')` → `{ success: true, data: await
  usersService.getOnboarding(currentUser.id) }`; `@Put('me/onboarding')` — body validated with
  `new ZodValidationPipe(UpdateOnboardingSchema)` → `{ success: true, data: await
  usersService.updateOnboarding(currentUser.id, dto) }`. (More routes are added to this SAME
  file in Phases 6 and 7 — do not create a second controller.) **Done check**: matches
  `contracts/user-endpoints.md` §onboarding exactly.

- [x] T056 [US3] Backend: create `src/users/users.module.ts` (`UsersModule`): `providers:
  [UsersService]`, `controllers: [UsersController]`, `imports: [AuthModule]` (for
  `SessionService`, needed by account deletion in Phase 6), `exports: [UsersService]`. Import
  `UsersModule` into `src/app.module.ts`. **Done check**: `npm run start:dev` boots with no DI
  errors; `GET /api/v1/users/me/onboarding` with a valid token returns the expected shape.

- [x] T057 [US3] Backend: write an integration test
  `test/integration/onboarding.integration.spec.ts`: for a fresh registered+verified user, `GET
  onboarding` → `completed: false`, `missing` includes all three required fields; `PUT
  onboarding` with only `goal` → `completed` still `false`; `PUT onboarding` with the remaining
  required fields → `completed: true`; then call the Milestone 2 Context Engine directly (import
  `ContextEngineService` in the test, or hit `POST /api/v1/ai/diagnostic` if reachable) for that
  same user and assert the assembled context's profile-derived fields
  (`experienceLevel`/`equipment`/etc., per T021) are populated, not null (proves FR-021/SC-005
  equivalent for this milestone). **Done check**: `npm run test:integration` passes.

- [x] T058 [US3] Frontend: create `src/features/auth/api/use-onboarding.ts`: `useOnboarding()`
  (query → `GET /users/me/onboarding`) and `useUpdateOnboarding()` (mutation → `PUT
  /users/me/onboarding`, invalidates the onboarding query on success). **Done check**: file
  type-checks.

- [x] T059 [US3] Frontend: create the onboarding wizard
  `src/app/[locale]/(app)/onboarding/page.tsx`: a client component with a small local step
  index (`useState`), one primary action per step ("Next"/"Finish"), a progress indicator
  (existing `Progress` component), and 7 steps in this order: goal (radio cards), experience
  level (radio cards), equipment (multi-select chips), workout days (multi-select day chips),
  dietary preferences (multi-select chips, allows none), allergies (free-form tag input, allows
  none), injuries (free-form tag input, allows none). On mount, call `useOnboarding()` to
  pre-fill any previously saved answers (resume). Call `useUpdateOnboarding()` after EACH step
  (incremental save, not just at the end) so leaving mid-way never loses progress. On the last
  step's completion, route to `/dashboard`. Include a skeleton while `useOnboarding()` is
  loading. **Done check**: completing all 7 steps persists and lands on the dashboard;
  navigating away after step 3 and returning resumes at step 4 with prior answers pre-filled.

- [x] T060 [US3] Frontend: in the login (T040) and verify-email (T042) success handlers,
  route to `/onboarding` when `user.onboardingCompleted === false`, otherwise `/dashboard` (you
  already wired this for login in T040 — confirm verify-email's post-verify success state links
  to `/login`, which itself performs the correct redirect after a subsequent sign-in). **Done
  check**: a brand-new verified user is taken to onboarding, not directly to the dashboard.

- [x] T061 [US3] Add an `onboarding` namespace to both `web/src/messages/en.json` and
  `ar.json` with keys for every step's title, options, and button labels used in T059. **Done
  check**: no hardcoded strings remain in the onboarding page.

- [x] T062 [US3] Frontend: write an `a11y` test (`jest-axe`, 0 violations) for the onboarding
  wizard (each step, both locales) and a unit test asserting the resume behavior (mock
  `useOnboarding` returning partial data → wizard opens on the correct step or pre-fills
  correctly per your chosen resume UX). **Done check**: `cd web && npm run test:a11y && npm run
  test:unit` pass.

**Checkpoint 5**: Onboarding data round-trips through the API, is resumable, completes
correctly, and is visible to the AI Context Engine; the wizard works end-to-end in the UI in
both languages.

---

## Phase 6: User Story 4 — Manage Profile & Preferences (Priority: P2)

**Goal**: A signed-in user can view and edit their profile, manage their active sessions, and
delete their account.

**Independent Test**: Fetch and update the profile via the API with valid and invalid values;
confirm validation errors are field-level and localized; confirm changing `preferredLanguage`
is reflected in the UI; delete the account and confirm the user, sessions, and AI memory are
all gone.

**Depends on**: US1, US2 (session list hooks already exist from T051).

- [x] T063 [US4] Backend: add to `src/users/users.service.ts`: `async getProfile(userId:
  string)` — return the shape from `contracts/user-endpoints.md` §GET /users/me (never
  `passwordHash`). `async updateProfile(userId: string, dto: UpdateProfileDto)` — partial
  `prisma.user.update`, return the same shape as `getProfile`. `async deleteAccount(userId:
  string): Promise<void>` — call `sessionService.revokeAllSessions(userId)`, call the Milestone
  2 `MemoryEngineService.deleteAllForUser(userId)` (inject it — add `AiModule` to imports of
  `UsersModule`, exporting `MemoryEngineService` from `AiModule` if it isn't already exported),
  then `prisma.user.delete({ where: { id: userId } })` (cascades remove `sessions`,
  `social_identities`, `auth_tokens` per the `onDelete: Cascade` relations from T008). **Done
  check**: after `deleteAccount`, querying for the user, their sessions, and their `ai_memory`
  rows all return nothing.

- [x] T064 [US4] Backend: add to `src/users/users.controller.ts`: `@Get('me')` → `{ success:
  true, data: await usersService.getProfile(currentUser.id) }`; `@Put('me')` — body validated
  with `new ZodValidationPipe(UpdateProfileSchema)` → `{ success: true, data: await
  usersService.updateProfile(currentUser.id, dto) }`; `@Delete('me')` → `await
  usersService.deleteAccount(currentUser.id)`, return `{ success: true, data: { deleted: true }
  }`. **Done check**: matches `contracts/user-endpoints.md` exactly; an invalid `age`/`heightCm`/
  `weightKg` returns 422 `VALIDATION_ERROR` with a field-level message.

- [x] T065 [US4] Frontend: create `src/features/auth/api/use-profile.ts`: `useUpdateProfile()`
  (mutation → `PUT /users/me`, on success calls `useSessionStore.getState().updateUser(data)`
  and, if `preferredLanguage` changed, navigates to the same pathname under the new locale
  prefix using the existing `next-intl` router) and `useDeleteAccount()` (mutation → `DELETE
  /users/me`, on success calls `setUnauthenticated()` and redirects to `/`). **Done check**:
  file type-checks.

- [x] T066 [US4] Frontend: create the profile page `src/app/[locale]/(app)/profile/page.tsx`:
  a form (react-hook-form + a Zod schema mirroring `UpdateProfileSchema`) pre-filled from
  `useMe()`/the session store for `fullName`, `age`, `gender`, `heightCm`, `weightKg`, `goal`,
  `activityLevel`, `fitnessLevel`, `preferredLanguage` (a language switcher control), a "Save"
  primary action with field-level validation errors and a success toast; below it, an "Active
  Sessions" section listing `useSessions()` results (device/browser via `userAgent`, "last
  used", a "Revoke" button per non-current session using `useRevokeSession()`, and the current
  session clearly marked); at the bottom, a "Delete Account" section behind a confirmation
  modal (existing `Modal`/`Dialog` component) that calls `useDeleteAccount()`. Include loading
  (skeleton) and error states. **Done check**: editing and saving the profile persists;
  revoking a non-current session removes it from the list; deleting the account signs the user
  out.

- [x] T067 [US4] Add a `profile` namespace to both `web/src/messages/en.json` and `ar.json`
  with keys for every label, validation message, and confirmation-modal copy used in T066.
  **Done check**: no hardcoded strings remain in the profile page.

- [x] T068 [US4] Backend: write an integration test
  `test/integration/profile-and-deletion.integration.spec.ts`: valid profile update persists
  and round-trips; an out-of-range `age`/`heightCm`/`weightKg` returns 422; seed a memory for a
  test user (via Milestone 2's `MemoryEngineService.storeMemory` or the `POST /ai/memory`
  endpoint), then `DELETE /users/me`, then confirm the user row, their sessions, and their
  `ai_memory` rows are all gone (SC-011). **Done check**: `npm run test:integration` passes.

- [x] T069 [US4] Frontend: write a unit test for profile form validation and an `a11y` test
  (`jest-axe`, 0 violations) for the profile page in both locales, including the delete-account
  confirmation modal open state. **Done check**: `cd web && npm run test:unit && npm run
  test:a11y` pass.

**Checkpoint 6**: Users can view/edit their profile, manage sessions, and delete their account
(with AI memory cleanup) end-to-end via both the API and the UI.

---

## Phase 7: User Story 5 — Password Recovery (Priority: P2)

**Goal**: A user who forgot their password can securely reset it without revealing account
existence, and the reset invalidates all prior sessions.

**Independent Test**: Request a reset for a known email → get a reset link (Stub log); complete
it with a new compliant password → old password fails, new one works, and prior sessions are
revoked. Request a reset for an unknown email → identical response shape/timing-insensitive
behavior to the known-email case.

**Depends on**: US1 (auth module, email service, token-hash util).

- [x] T070 [US5] Backend: add to `src/auth/auth.service.ts`: `async forgotPassword(dto:
  ForgotPasswordDto): Promise<void>` — find the user; if found, generate + hash a token, insert
  an `AuthToken` (`type: 'password_reset'`, `expiresAt: now + env.PASSWORD_RESET_TTL seconds`),
  and `emailService.sendPasswordResetEmail(...)`; if not found, do nothing — the CONTROLLER
  always responds the same way either way (T072), so this method must never throw for a missing
  user. `async resetPassword(dto: ResetPasswordDto): Promise<void>` — hash the incoming token,
  find a matching, unconsumed, unexpired `AuthToken` of type `password_reset` (else throw
  `INVALID_TOKEN`/`TOKEN_EXPIRED`/`TOKEN_CONSUMED`); check `passwordService.isStrongEnough`
  (else `VALIDATION_ERROR`); hash the new password, update the user, mark the token consumed,
  and call `sessionService.revokeAllSessions(userId)`. **Done check**: resetting invalidates a
  previously-issued refresh cookie for that user.

- [x] T071 [US5] Backend: add to `src/auth/auth.controller.ts`: `@Public() @Throttle({ default:
  { limit: 5, ttl: 60000 } }) @Post('forgot-password')` — body validated with `new
  ZodValidationPipe(ForgotPasswordSchema)`, calls `authService.forgotPassword`, ALWAYS returns
  `{ success: true, data: { sent: true } }` regardless of outcome (SC-006). `@Public() @Post
  ('reset-password')` — body validated with `new ZodValidationPipe(ResetPasswordSchema)`, calls
  `authService.resetPassword`, returns `{ success: true, data: { reset: true } }`. **Done
  check**: matches `contracts/auth-endpoints.md` exactly.

- [x] T072 [US5] Frontend: create `src/features/auth/api/use-password-reset.ts`:
  `useForgotPassword()` (mutation → `POST /auth/forgot-password`) and `useResetPassword()`
  (mutation → `POST /auth/reset-password`). **Done check**: file type-checks.

- [x] T073 [US5] Frontend: create the forgot-password page
  `src/app/[locale]/(public)/(auth)/forgot-password/page.tsx` (email field, submit → always
  shows the same instructive success state: "if an account exists, we've sent a reset link" —
  never conditionally different) and the reset-password page
  `src/app/[locale]/(public)/(auth)/reset-password/page.tsx` (reads `?token=`, new-password
  field with strength feedback matching `isStrongEnough`, submit → success state linking to
  `/login`, or a friendly expired/invalid-token error with a link back to `/forgot-password`).
  **Done check**: both flows work end-to-end using the Stub-logged reset link.

- [x] T074 [US5] Add keys to both `en.json`/`ar.json` for these two pages under the `auth`
  namespace (e.g. `auth.forgotPassword.*`, `auth.resetPassword.*`). **Done check**: no hardcoded
  strings remain in either page.

- [x] T075 [US5] Backend: write an integration test
  `test/integration/password-reset.integration.spec.ts`: forgot-password for a known email vs.
  an unknown email → both return `{ sent: true }` with the same shape (assert response bodies
  are byte-for-byte identical aside from nothing user-specific); complete a real reset for the
  known user → old password login fails with `INVALID_CREDENTIALS`, new password login
  succeeds; a previously-active session for that user is now revoked (its access token's `sid`
  is denylisted); reusing the same reset token again → `TOKEN_CONSUMED`; an expired token (mock
  by inserting an already-expired `AuthToken` row directly) → `TOKEN_EXPIRED`. **Done check**:
  `npm run test:integration` passes.

**Checkpoint 7**: Password recovery works end-to-end without leaking account existence, and
resets safely revoke all prior sessions.

---

## Phase 8: User Story 6 — Sign in with Google (Priority: P2)

**Goal**: A user can authenticate with Google, with new accounts routed into onboarding and a
safe linking policy for emails that already have a password account.

**Independent Test**: With test Google OAuth credentials configured, complete the consent
screen and land back in the app authenticated. Without credentials configured (the local
default), confirm the app still boots and the Google endpoints fail gracefully rather than
crashing.

**Depends on**: US1 (session creation, token issuance).

- [x] T076 [US6] Backend: create `src/auth/strategies/google.strategy.ts`
  (`GoogleStrategy extends PassportStrategy(Strategy, 'google')`), constructed with `clientID:
  env.GOOGLE_CLIENT_ID`, `clientSecret: env.GOOGLE_CLIENT_SECRET`, `callbackURL:
  env.GOOGLE_CALLBACK_URL`, `scope: ['email', 'profile']`. Its `validate(accessToken,
  refreshToken, profile, done)` calls `done(null, { providerAccountId: profile.id, email:
  profile.emails?.[0]?.value ?? null, emailVerified: profile.emails?.[0]?.verified ?? false,
  fullName: profile.displayName })`. Guard against booting when credentials are empty: only
  register this strategy/provider in `AuthModule` (T079) if `env.GOOGLE_CLIENT_ID` is
  non-empty — wrap its registration in an `if` inside the module's provider factory, or simply
  still provide it (passport-google-oauth20 tolerates empty strings at construction; it will
  only fail when a request actually hits it) and rely on T078's early-return guard instead.
  **Done check**: file type-checks; the app still boots with empty Google env vars.

- [x] T077 [US6] Backend: add a pure, testable linking function to `src/auth/auth.service.ts`:
  `async resolveGoogleLogin(googleProfile: { providerAccountId: string; email: string | null;
  emailVerified: boolean; fullName: string }): Promise<User>`:
  1. If `!googleProfile.email || !googleProfile.emailVerified` →
     `throw new AuthError('OAUTH_FAILED', 'Google account has no verified email')`.
  2. Look up `SocialIdentity` by `{ provider: 'google', providerAccountId }`; if found, return
     its linked `User`.
  3. Else look up `User` by `email` (case-insensitive); if found, create a `SocialIdentity` row
     linking it and return that user.
  4. Else create a new `User` (`role: 'user'`, `emailVerified: true`, `passwordHash: null`,
     `fullName: googleProfile.fullName`, `email: googleProfile.email`) AND a `SocialIdentity`
     row, and return the new user.
  **Done check**: this function is called by the callback route (T078) but is unit-testable in
  isolation without needing an HTTP request (see T081).

- [x] T078 [US6] Backend: add to `src/auth/auth.controller.ts`:
  `@Public() @Get('google')` — if `!env.GOOGLE_CLIENT_ID`, `throw new AuthError('OAUTH_FAILED',
  'Google sign-in is not configured')` immediately (before invoking any guard); otherwise
  `@UseGuards(AuthGuard('google'))` triggers the redirect to Google (Nest/passport handles this
  once the guard runs — structure the method body to do nothing, the guard does the redirect).
  `@Public() @UseGuards(AuthGuard('google')) @Get('google/callback')` — reads
  `req.user` (populated by `GoogleStrategy.validate`), calls
  `authService.resolveGoogleLogin(req.user)`, then the SAME session-creation steps as `login`
  (T030): create a session, sign an access token, set the refresh cookie, then
  `res.redirect(env.WEB_APP_URL + '/' + <default locale, e.g. 'ar'> + '/google-callback')` (a
  frontend bridge page, T080, bootstraps the access token from the now-set cookie — never put
  the access token in the redirect URL). On an `AuthError('OAUTH_FAILED', ...)` thrown anywhere
  in this flow, redirect instead to `env.WEB_APP_URL + '/ar/login?error=oauth_failed'`. **Done
  check**: with valid test Google credentials, the full redirect round-trip authenticates the
  user; with empty credentials, hitting `GET /api/v1/auth/google` returns the typed
  `OAUTH_FAILED` error instead of a crash or an unhandled exception.

- [x] T079 [US6] Backend: add `GoogleStrategy` to `src/auth/auth.module.ts`'s `providers` array
  (alongside `JwtStrategy`). **Done check**: `npm run start:dev` boots successfully with empty
  `GOOGLE_CLIENT_ID`/`SECRET`.

- [x] T080 [US6] Frontend: create the bridge page
  `src/app/[locale]/(public)/(auth)/google-callback/page.tsx`: on mount, run the same
  bootstrap sequence as `route-guard.tsx` (T050) — `POST /auth/refresh` using the cookie the
  backend just set, then `GET /users/me`, then `setAuthenticated(user, accessToken)` — and
  route to `/onboarding` or `/dashboard` based on `user.onboardingCompleted`, exactly like the
  login page's post-success logic. Show a brief loading state while this resolves, and a
  friendly error state with a link to `/login` if it fails. **Done check**: after the Google
  OAuth redirect, the user lands authenticated on the correct page.

- [x] T081 [US6] Frontend: add a "Continue with Google" button (existing `Button` component,
  `variant="outline"`, a Google "G" icon — use a static inline SVG since Lucide has no brand
  icons; this is the one narrow exception to "Lucide only," reserved for this third-party
  brand mark) to both the login (T040) and register (T041) pages, linking (plain `<a href>`,
  not a client-side router push, since this must hit the backend directly) to
  `${env.NEXT_PUBLIC_API_BASE_URL}/auth/google`. **Done check**: clicking it navigates to
  Google's consent screen when credentials are configured.

- [x] T082 [US6] Add `auth.continueWithGoogle` (and any Google-callback loading/error copy) to
  both `en.json` and `ar.json`. **Done check**: no hardcoded strings remain.

- [x] T083 [US6] Backend: write unit tests `test/unit/google-linking.spec.ts` for
  `resolveGoogleLogin` (T077) using a mocked Prisma: (a) new Google profile with no matching
  user/identity → creates a new verified user + identity; (b) existing `SocialIdentity` →
  returns the linked user with no new rows; (c) no existing identity but a matching verified
  email on an existing password-based user → links without duplicating; (d) `emailVerified:
  false` or `email: null` → throws `OAUTH_FAILED`. **Done check**: `npm run test:unit` passes
  all four cases. (Do NOT write a live-network Google integration test — out of scope per
  `research.md` R11.)

**Checkpoint 8**: Google sign-in works end-to-end when configured, and the app remains fully
functional (with the Google button simply failing gracefully) when it isn't.

---

## Phase 9: User Story 7 — Role-Based Access Control (Priority: P3)

**Goal**: Admin-only capabilities are enforced strictly server-side; regular users are denied.

**Independent Test**: As a seeded `user`, call an admin endpoint → 403. As the seeded `admin`
(T020) → 200. Unauthenticated → 401. Confirm no client-supplied `role` field can self-elevate a
user during registration or profile update.

**Depends on**: US1 (guards, current user).

- [x] T084 [US7] Backend: create `src/auth/decorators/roles.decorator.ts`: `export const
  ROLES_KEY = 'roles'; export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY,
  roles);`. Create `src/auth/guards/roles.guard.ts` (`RolesGuard implements CanActivate`):
  read required roles via `Reflector.getAllAndOverride(ROLES_KEY, [handler, class])`; if none
  declared, allow; else check `context.switchToHttp().getRequest().user.role` is included,
  returning `true`/`false` (Nest converts a `false` return from a guard into a generic 403 —
  for the exact `FORBIDDEN` envelope shape, instead `throw new AuthError('FORBIDDEN', ...)`
  when the role doesn't match, so it flows through `AuthExceptionFilter`). **Done check**: unit
  test (see T089) covers allow/deny/no-roles-declared.

- [x] T085 [US7] Backend: register the guard globally, AFTER the auth guard. In
  `src/app.module.ts`, add `{ provide: APP_GUARD, useClass: RolesGuard }` to `providers` (Nest
  runs `APP_GUARD`s in registration order, so keep `JwtAuthGuard` registered before this one —
  confirm the order in the array). **Done check**: `npm run start:dev` boots with no DI errors.

- [x] T086 [US7] Backend: create a minimal `src/admin/admin.module.ts`,
  `src/admin/admin.controller.ts` (`@Controller('admin') @Roles('admin')` at the class level so
  every route in it requires admin): `@Get('users')` — `prisma.user.findMany({ take: 50, select:
  { id, email, fullName, role, emailVerified, createdAt } })` (never `passwordHash`), returns
  `{ success: true, data: { users } }`. `@Get('analytics')` — a simple placeholder:
  `{ success: true, data: { totalUsers: await prisma.user.count(), verifiedUsers: await
  prisma.user.count({ where: { emailVerified: true } }) } }`. `@Post('exercises')` — body
  `{ name, category, muscleGroup, difficulty, instructions }` (a simple inline Zod schema),
  creates an `Exercise` row via `prisma.exercise.create`, returns it. Register `AdminModule` in
  `src/app.module.ts`. **Done check**: matches `contracts/user-endpoints.md` §Admin; the three
  routes work for the seeded admin user.

- [x] T087 [US7] Backend: audit (no code change expected, just confirm): re-read
  `RegisterSchema`, `LoginSchema`, and `UpdateProfileSchema` (T017/T018) and confirm none of
  them include a `role` field, so a malicious `{ ..., "role": "admin" }` in a register/login/
  profile-update request body is silently stripped by Zod's default object parsing (no
  `.passthrough()` anywhere) and never reaches `prisma.user.create`/`update`. **Done check**:
  add one line to `test/unit/rbac.spec.ts` (T089) asserting `RegisterSchema.parse({ email:
  'x@x.com', password: 'password123', fullName: 'X', role: 'admin' })` produces a parsed object
  with NO `role` key.

- [x] T088 [US7] Backend: write unit tests `test/unit/rbac.spec.ts` for `RolesGuard`: a route
  requiring `'admin'` allows a request with `user.role === 'admin'`, denies `'user'` (throws
  `AuthError('FORBIDDEN', ...)`), and a route with no `@Roles()` metadata allows any
  authenticated role. Include the mass-assignment check from T087 in this same file. **Done
  check**: `npm run test:unit` passes.

- [x] T089 [US7] Backend: write an integration test `test/integration/rbac.integration.spec.ts`:
  log in as the seeded `admin` user (T020) → `GET /admin/users` → 200 with a `users` array
  (assert no `passwordHash` field appears anywhere in the response, SC-007); log in as the
  seeded `coldStartUser` (`role: 'user'`) → `GET /admin/users` → 403 `FORBIDDEN`; no token →
  `GET /admin/users` → 401 `UNAUTHORIZED` (SC-004). **Done check**: `npm run test:integration`
  passes all three cases.

**Checkpoint 9**: Admin endpoints are unreachable by non-admins and unauthenticated callers,
enforced entirely server-side; no request body can self-elevate a role.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Close the loop on privacy, CI, documentation, and the constitution's Definition of
Done across everything built in Phases 1–9.

- [x] T090 [P] Backend: extend the Pino redaction list in `src/common/logging/logger.module.ts`
  (Milestone 2 file) to also redact auth secrets: add `'*.password'`, `'*.passwordHash'`,
  `'*.rawRefreshToken'`, `'*.refreshTokenHash'`, `'*.tokenHash'`, `'req.headers.cookie'`
  (already likely covered, confirm it's present), `'res.headers[\"set-cookie\"]'`. **Done
  check**: a manually logged object containing a `password` field shows `[Redacted]` in the
  dev/pino-pretty output.

- [x] T091 [P] Backend: privacy/secret-leakage audit — grep every controller/service response
  path under `src/auth/` and `src/users/` for any accidental return of `passwordHash`,
  `refreshTokenHash`, or `tokenHash`. Confirm `getProfile`/`getOnboarding`/`listSessions`/the
  `login`/`register` response builders only ever construct explicit allow-listed objects (never
  `return user` / `return session` directly by spreading the full Prisma row). **Done check**:
  no response builder spreads a raw Prisma model; SC-007 holds by construction.

- [x] T092 [P] Extend `.github/workflows/ci.yml`'s existing `api` job (added in Milestone 2) so
  its env includes the Milestone 3 variables with safe CI defaults (`JWT_ACCESS_SECRET`,
  `JWT_REFRESH_SECRET` set to throwaway CI values, `EMAIL_PROVIDER=stub`,
  `GOOGLE_CLIENT_ID`/`SECRET` left empty, `WEB_APP_URL=http://localhost:3000`), and confirm
  `npx prisma migrate deploy` in that job picks up the new Milestone 3 migration automatically
  (it will, since migrations are applied in order). Do not add a live-Google-OAuth step to CI.
  **Done check**: workflow YAML is valid; a fresh CI run applies all migrations and passes
  `test:unit` + `test:integration` for `api`, and the existing `web` job's `test:unit` +
  `test:a11y` still pass with the new auth/onboarding/profile screens included.

- [x] T093 Update `api/README.md`: add the Milestone 3 env vars (link to `.env.example`), the
  seeded credentials from T020 (`richUser`/`coldStartUser` emails + shared password
  `CoachakDemo123!`, noting `richUser` is the admin), a note that Google login is optional
  locally, and a new "Auth & User Endpoints" section listing every route from
  `contracts/auth-endpoints.md` and `contracts/user-endpoints.md`. Link to
  `../specs/003-authentication-user-management/{spec,plan}.md` and its `contracts/`. **Done
  check**: following the README from a fresh clone results in a working, loggable-into API.

- [x] T094 Update `web/README.md` with the new auth/onboarding/profile routes and a short note
  on the session model (in-memory access token + httpOnly refresh cookie, no localStorage).
  **Done check**: README accurately reflects the new screens.

- [x] T095 Run the full `quickstart.md` validation (all 6 scenarios) end to end — register/
  verify/login, route protection + refresh, onboarding feeding the Context Engine, RBAC,
  password reset, account deletion — and fix any gaps found. **Done check**: every quickstart
  scenario passes as written.

- [x] T096 Final constitution/Definition-of-Done review for Milestone 3: confirm (a) every new
  screen (login, register, verify-email, forgot-password, reset-password, onboarding, profile,
  google-callback) is fully bilingual with no hardcoded strings, renders correctly RTL in
  Arabic, and passes `jest-axe` with 0 violations; (b) no screen uses the AI gradient (these are
  not AI surfaces); (c) the access token is never persisted to `localStorage` and the refresh
  token never leaves its httpOnly cookie; (d) every admin capability is enforced server-side
  (re-confirm by temporarily commenting out the UI's admin-hiding logic, if any exists, and
  verifying the API still denies non-admins); (e) `cd api && npm run typecheck && npm run lint
  && npm run build && npm run test:unit && npm run test:integration` all pass; (f) `cd web &&
  npm run typecheck && npm run lint && npm run build && npm run test:unit && npm run test:a11y`
  all pass. **Done check**: all six confirmed; Milestone 3 Definition of Done satisfied.

---

## Dependencies & Execution Order

### Phase order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** must finish before any user story.
- **Phase 3 (US1 Register/Verify/Login)** is the MVP and must come first — every other story
  needs a real authenticated user to exist.
- **Phase 4 (US2 Sessions/Refresh/Route Protection)** depends on US1's auth module and
  completes the security backbone every later story relies on being safe.
- **Phase 5 (US3 Onboarding)** depends on US1 (needs an authenticated, verified user).
- **Phase 6 (US4 Profile)**, **Phase 7 (US5 Password Recovery)**, and **Phase 8 (US6 Google)**
  each depend only on US1 + US2, and are independent of each other and of US3 — they can be
  built in parallel by different developers once Phase 4 is done.
- **Phase 9 (US7 RBAC)** depends on US1 + US2 (needs the guard/current-user plumbing) but not
  on US3–US6.
- **Phase 10 (Polish)** last.

### Story dependency summary

- US1 (P1): after Foundational. **MVP.**
- US2 (P1): after US1.
- US3 (P1): after US1 (independent of US2 functionally, but do US2 first per phase order above
  since it hardens the whole app).
- US4 (P2): after US1 + US2. Independent of US3/US5/US6.
- US5 (P2): after US1. Independent of US2's session UI, US3, US4, US6.
- US6 (P2): after US1. Independent of US3/US4/US5.
- US7 (P3): after US1 + US2. Independent of US3–US6.

### Within a story

- Services before controllers; controllers before frontend hooks; hooks before pages; unit
  tests alongside/after services; integration tests after the real DB path works.
- Run the phase Checkpoint before advancing.

---

## Parallel Execution Examples

```text
# Phase 1: independent installs/folders
T002 (frontend deps) | T003 (backend folders) | T004 (frontend folders)

# Phase 2: independent utility files (after the schema/migration tasks T007-T010)
T011 (AuthError) | T012 (AuthExceptionFilter) | T014 (ZodValidationPipe) | T015 (PasswordService) | T016 (token-hash util) | T017 (auth schemas) | T018 (user schemas) | T021 (profile source)

# After Phase 4 (US1+US2) completes: independent stories
Phase 6 (Profile) | Phase 7 (Password Recovery) | Phase 8 (Google) | Phase 9 (RBAC)

# Phase 10: independent audits
T090 (redaction) | T091 (leakage audit) | T092 (CI)
```

---

## Implementation Strategy

### MVP first

1. Phase 1 (Setup) → Phase 2 (Foundational) → Phase 3 (US1 Register/Verify/Login).
2. **STOP and validate** (Checkpoint 3): a new user can register, verify, and sign in through
   both the API and the UI, bilingually.
3. This is a demoable MVP: real accounts replace the Milestone 1 placeholder session.

### Incremental delivery

1. Add US2 (Sessions/Refresh/Route Protection) → validate the full security backbone
   (Checkpoint 4). This is the point route protection becomes real (replacing the Milestone 1
   skeleton).
2. Add US3 (Onboarding) → validate the AI platform receives onboarding data (Checkpoint 5).
3. Add US4, US5, US6 (Profile, Password Recovery, Google) → can proceed in parallel; validate
   each independently (Checkpoints 6–8).
4. Add US7 (RBAC) → validate admin enforcement (Checkpoint 9).
5. Polish (Phase 10) → validate full Definition of Done + quickstart + CI.

### Suggested MVP scope

**Phases 1–4 (Setup + Foundational + US1 + US2)** — the smallest slice that proves a real,
secure, revocable authentication system protects the app end-to-end.

---

## Notes

- `[P]` = different file, no unfinished dependency → safe to parallelize.
- `[USx]` maps each task to its user story for traceability.
- Run `cd api && npm run typecheck && npm run lint` and `cd web && npm run typecheck && npm run
  lint` after every task; run the phase Checkpoint before moving on.
- Never store the access token in `localStorage`, never expose the refresh token to
  JavaScript, and never let a password/hash/token appear in a response body or a log line.
- Every screen added in this milestone must be bilingual, RTL-correct, accessible, and built
  only from existing design-system components — no exceptions, no "we'll add translations
  later."
- Request/response shapes, error codes, and the RBAC/linking policies are copied verbatim from
  `contracts/` — always defer to those files when in doubt.
- Do NOT add AI model calls, prompts, or new AI schemas in this milestone — Milestone 3 only
  produces data (identity, profile, onboarding) for the AI platform to consume; the one
  permitted AI-adjacent touch point is the additive `profile.source.ts` edit (T021) and the
  account-deletion call into `MemoryEngineService` (T063).
