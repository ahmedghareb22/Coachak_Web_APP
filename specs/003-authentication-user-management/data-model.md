# Data Model: Authentication & User Management (Milestone 3)

**Feature**: `003-authentication-user-management` | **Date**: 2026-07-04

All schema changes are **additive** and preserve Milestone 2 compatibility: new `users` columns
are nullable (or defaulted), and the AI Context Engine's `getProfile(prisma, userId)` continues
to work unchanged (and is optionally enriched with the new onboarding fields). Column naming
follows the existing snake_case DB / camelCase Prisma convention.

---

## 1. `users` (extended)

Existing columns (from `DATABASE_SCHEMA.md` / Milestone 2 `schema.prisma`): `id`, `email`,
`full_name`, `age`, `gender`, `height_cm`, `weight_kg`, `goal`, `activity_level`, `created_at`.

**New columns (all additive):**

| Column                    | Type          | Prisma            | Notes |
|---------------------------|---------------|-------------------|-------|
| `password_hash`           | TEXT NULL     | `passwordHash String?` | argon2id hash; NULL for Google-only accounts |
| `role`                    | TEXT NOT NULL DEFAULT `'user'` | `role String @default("user")` | `'user'` \| `'admin'` |
| `email_verified`          | BOOLEAN NOT NULL DEFAULT false | `emailVerified Boolean @default(false)` | Google sign-ups start verified |
| `preferred_language`      | TEXT NULL     | `preferredLanguage String?` | `'ar'` \| `'en'`; drives UI locale |
| `fitness_level`           | TEXT NULL     | `fitnessLevel String?` | profile field |
| `experience_level`        | TEXT NULL     | `experienceLevel String?` | onboarding field |
| `equipment`               | TEXT[] NULL   | `equipment String[]` | onboarding: equipment availability |
| `workout_days`            | TEXT[] NULL   | `workoutDays String[]` | onboarding: available days |
| `dietary_preferences`     | TEXT[] NULL   | `dietaryPreferences String[]` | onboarding |
| `allergies`               | TEXT[] NULL   | `allergies String[]` | onboarding |
| `injuries`                | TEXT[] NULL   | `injuries String[]` | onboarding |
| `onboarding_completed_at` | TIMESTAMP NULL | `onboardingCompletedAt DateTime?` | NULL ⇒ onboarding incomplete/resumable |
| `updated_at`              | TIMESTAMP NULL | `updatedAt DateTime? @updatedAt` | audit |

**Relations added**: `sessions Session[]`, `socialIdentities SocialIdentity[]`,
`authTokens AuthToken[]`.

**Validation (enforced by Zod at the boundary, server-authoritative):**
- `role ∈ {user, admin}`; `preferredLanguage ∈ {ar, en}`.
- `age` 13–120; `heightCm` 50–260; `weightKg` 20–400; reject impossible values (FR-017, US4-3).
- `email` unique, RFC-valid, lowercased; `fullName` 1–100 chars.

---

## 2. `sessions` (new)

One row per device/login; the durable source of truth for refresh tokens (R3/R4).

```prisma
model Session {
  id               String    @id @default(uuid()) @db.Uuid
  userId           String    @map("user_id") @db.Uuid
  refreshTokenHash String    @map("refresh_token_hash")   // hash only, never raw
  userAgent        String?   @map("user_agent")
  ipAddress        String?   @map("ip_address")
  createdAt        DateTime  @default(now()) @map("created_at")
  lastUsedAt       DateTime  @default(now()) @map("last_used_at")
  expiresAt        DateTime  @map("expires_at")
  revokedAt        DateTime? @map("revoked_at")
  replacedById     String?   @map("replaced_by_id") @db.Uuid   // rotation chain

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId], map: "idx_sessions_user")
  @@map("sessions")
}
```

- **Active** = `revokedAt IS NULL AND expiresAt > now()`.
- **Rotation**: refresh issues a new row and sets the old row's `replacedById`; presenting a
  consumed (already-replaced) token ⇒ reuse detected ⇒ revoke the whole chain for that user.
- **Revocation** writes `revokedAt` and pushes `sessionId` to the Redis denylist (TTL = access
  token lifetime) so live access tokens are rejected promptly.

---

## 3. `social_identities` (new)

Links external providers (Google) to a `users` row (R7).

```prisma
model SocialIdentity {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @map("user_id") @db.Uuid
  provider          String                                   // 'google'
  providerAccountId String   @map("provider_account_id")     // Google 'sub'
  email             String?
  createdAt         DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId], map: "uq_social_provider_account")
  @@index([userId], map: "idx_social_identities_user")
  @@map("social_identities")
}
```

- Linking policy: match on Google **verified** email → attach to existing user; else create user.

---

## 4. `auth_tokens` (new)

Single-use, hashed, time-limited tokens for email verification and password reset (R5).

```prisma
model AuthToken {
  id         String    @id @default(uuid()) @db.Uuid
  userId     String    @map("user_id") @db.Uuid
  type       String                                       // 'email_verification' | 'password_reset'
  tokenHash  String    @map("token_hash")                 // hash only, never raw
  expiresAt  DateTime  @map("expires_at")
  consumedAt DateTime? @map("consumed_at")                // single-use guard
  createdAt  DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, type], map: "idx_auth_tokens_user_type")
  @@map("auth_tokens")
}
```

- Verification TTL ~24h; reset TTL ~1h. Consumed or expired tokens are rejected.
- On successful password reset: consume token **and** revoke all of the user's sessions.

---

## 5. Transient / derived objects (not persisted)

- **AccessTokenClaims**: `{ sub: userId, role, sid: sessionId, type: 'access', iat, exp }`.
- **AuthenticatedUser** (request context via `@CurrentUser()`): `{ id, email, role,
  emailVerified, sessionId }` — attached by `JwtAuthGuard`, never includes secrets.
- **OnboardingState** (derived): `{ completed: boolean, missing: string[] }` computed from the
  onboarding columns + `onboardingCompletedAt`; drives resume vs. skip (FR-022) and tells the
  Context Engine which categories are known-absent (cold-start, Milestone 2).
- **SessionView** (for GET sessions): `{ id, current: boolean, userAgent, ipAddress, createdAt,
  lastUsedAt, expiresAt }` — no token material.

---

## 6. Zod DTO schemas (source of truth for validation)

Defined under `api/src/auth/schemas/` and mirrored (shape) in `web/src/features/auth/schemas/`:

- `RegisterSchema`: `{ email, password (strength policy), fullName }`.
- `LoginSchema`: `{ email, password }`.
- `ForgotPasswordSchema`: `{ email }`.
- `ResetPasswordSchema`: `{ token, password }`.
- `VerifyEmailSchema`: `{ token }` / `ResendVerificationSchema`: `{ email }`.
- `UpdateProfileSchema`: partial of profile fields with range validation (matches `PUT
  /users/me` in `API_SPEC.md`, extended with name/age/gender/language/fitnessLevel).
- `UpdateOnboardingSchema`: `{ goal?, experienceLevel?, equipment?, workoutDays?,
  dietaryPreferences?, allergies?, injuries? }` (all partial → supports incremental save/resume).

---

## 7. Migration & compatibility notes

- One additive Prisma migration: `ALTER TABLE users ADD COLUMN ...` (nullable/defaulted) + three
  `CREATE TABLE` statements + indexes. No column drops, no type changes to existing columns.
- Milestone 2 **seed** keeps working; extend it to (a) set `role='admin'`, `email_verified=true`
  on one seeded user for RBAC testing and (b) mark the "rich" user `onboarding_completed_at` set,
  the "cold-start" user NULL — matching the AI platform's existing rich/cold-start fixtures.
- The AI **Context Engine** `getProfile` source may be optionally extended to return
  `fitnessLevel`, `experienceLevel`, `equipment`, `workoutDays`, `dietaryPreferences`,
  `allergies`, `injuries`, and `preferredLanguage`; this is additive and does not alter the
  mediation pipeline (Constitution III unaffected).
