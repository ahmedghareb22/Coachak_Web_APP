# Research: Authentication & User Management (Milestone 3)

**Feature**: `003-authentication-user-management` | **Date**: 2026-07-04

This document records the technical decisions that resolve every ambiguity in `spec.md` before
design. Each decision states what was chosen, why, and what was rejected.

---

## R1. Auth approach — custom NestJS JWT vs. Supabase Auth (the flagged contradiction)

**Decision**: Implement a **custom NestJS authentication module** issuing JWT access tokens +
rotating refresh tokens. **Do NOT use Supabase Auth.** Supabase remains reserved for **Storage**
(media) only, exactly as the constitution states.

**Rationale**:
- The **Coachak Constitution** (Technology & Platform Constraints) is explicit and authoritative:
  *Auth = "JWT with refresh-token rotation, Google social login, RBAC (User / Admin)"*, and lists
  Supabase only under *Data → Supabase Storage (media)*. Governance says the constitution wins
  over other documents on conflicts.
- `API_SPEC.md` already defines first-party `/auth/register`, `/auth/login`, `/auth/refresh`,
  `/auth/logout` endpoints under our own `/api/v1` gateway — a shape that maps to a NestJS auth
  module, not a hosted provider's SDK.
- Milestone 2 already built the NestJS `api/` app with Prisma, Redis, Pino, structured errors,
  and an exception-filter pattern. A custom module reuses all of it and keeps the AI Context
  Engine's `getProfile(prisma, userId)` source working with no indirection.
- Avoids vendor lock-in, keeps user data in our own Postgres (where the AI platform reads it),
  and keeps token/session logic under our control for RBAC and reuse detection.

**Alternatives rejected**:
- *Supabase Auth* (as literally written in the plan's Spec-Kit prompt): rejected because it
  contradicts the constitution, splits the user record between Supabase and our Postgres (the AI
  Context Engine reads `users` in our DB), and duplicates session/RBAC concerns we must own.
- *Auth0 / Clerk / other hosted*: same lock-in/data-split objections; not in the approved stack.

**Action**: Treated as resolved. The spec's Assumptions note is satisfied by this decision.

---

## R2. Password hashing

**Decision**: **argon2id** via the `argon2` package, with sensible memory/time cost parameters
kept in config; a documented password strength policy (min length 8 per `API_SPEC.md` example,
recommended ≥ 10 with basic composition/deny-common-passwords checks) validated by Zod.

**Rationale**: argon2id is the current OWASP-recommended password hash (memory-hard, resistant
to GPU attacks). Config-driven cost lets us tune for the Performance Budget without code changes.

**Alternatives rejected**: bcrypt (fine but older, 72-byte truncation quirk); plain PBKDF2
(weaker against GPU); never store reversible or unsalted hashes.

---

## R3. Token strategy & delivery

**Decision**:
- **Access token**: signed JWT, short-lived (~15 min), contains `sub` (userId), `role`, `sid`
  (session id), `type: 'access'`. Sent by the client as `Authorization: Bearer <token>`.
- **Refresh token**: opaque high-entropy random string, long-lived (~30 days), **stored only as
  a hash** in the `sessions` table, delivered to the browser as an **httpOnly, Secure,
  SameSite=Lax cookie** scoped to `/api/v1/auth`. Never readable by JS.
- **Rotation with reuse detection**: every `/auth/refresh` issues a new refresh token, marks the
  old session row `replacedById`; if a already-rotated (consumed) refresh token is presented, it
  signals theft → the whole session chain for that user/device is revoked.

**Rationale**: Short access tokens limit blast radius; opaque hashed refresh tokens in DB are
revocable (unlike stateless JWT refresh); httpOnly cookie mitigates XSS token theft; rotation +
reuse detection is the standard defense against refresh-token replay. The existing `web` API
client already has a `/auth/refresh` seam and `UNAUTHORIZED`-triggered retry (see
`web/src/lib/api/client.ts`), so this slots in cleanly.

**Alternatives rejected**: storing refresh token in `localStorage` (XSS-exposed); stateless
JWT-only refresh (not revocable); long-lived access tokens (large theft window).

---

## R4. Session storage & revocation

**Decision**: Authoritative session state lives in a Postgres **`sessions`** table (one row per
device/login: hashed refresh token, userAgent, ip, createdAt, lastUsedAt, expiresAt, revokedAt,
replacedById). **Redis** holds a short-TTL **denylist of revoked session ids** so already-issued
access tokens can be rejected before their 15-min expiry when a session is revoked. Sessions are
listable and individually revocable by the user; logout revokes the current session; "logout all"
and password change revoke all of a user's sessions.

**Rationale**: DB is the durable source of truth; Redis (already provisioned) makes revocation
felt immediately for access tokens. Meets FR-006, FR-007, FR-014 and SC-003/SC-010.

**Alternatives rejected**: pure-Redis sessions (loses durability/audit); no denylist (revoked
users keep access for up to the access-token lifetime).

---

## R5. Email verification & password reset tokens

**Decision**: Both are **opaque random tokens**, **hashed at rest** in an `auth_tokens` table,
**single-use** (`consumedAt`), and **time-limited** (email verification TTL ~24h, password reset
TTL ~1h). The raw token is embedded in a link sent by email; only its hash is stored. Requesting
a reset for a non-existent email returns the **same** response as for an existing one
(anti-enumeration). Password reset success **revokes all sessions**.

**Rationale**: Matches FR-002, FR-008, SC-006; hashing prevents DB-leak token reuse; single-use
+ TTL prevents replay; uniform responses prevent enumeration.

**Alternatives rejected**: storing raw tokens; JWT-encoded reset links (can't easily invalidate
single-use); revealing "email not found" (enables enumeration).

---

## R6. Email delivery abstraction

**Decision**: A pluggable **`EmailService`** interface with two providers selected by config —
a **`StubEmailProvider`** (default; logs the verification/reset link, deterministic for tests
and offline dev) and a real **SMTP/transactional provider** (e.g., nodemailer/Resend) wired via
env only. Mirrors the Milestone 2 Model Router `Stub`/`Gemini` pattern.

**Rationale**: Keeps local dev and CI fully offline and deterministic (like the AI Stub
provider), while allowing a real provider in production with zero code change. Supports the
testing strategy (R11) and the constitution's model-portability philosophy applied to email.

**Alternatives rejected**: hard dependency on a live email provider (breaks offline dev/CI, non-
deterministic tests).

---

## R7. Google social login & account-linking policy

**Decision**: OAuth 2.0 **Authorization Code** flow via `passport-google-oauth20`. Endpoints:
`GET /auth/google` (redirect to Google) and `GET /auth/google/callback` (exchange code, resolve
identity, establish a Coachak session exactly like email login). **Linking policy**: match on
Google's **verified** email — if a `users` row with that email exists, link a `social_identities`
row to it (no duplicate account); if not, create a new user (email pre-verified) and route to
onboarding. A Google account with no/unverified email is rejected with a friendly error.

**Rationale**: Authorization Code is the secure server-side flow; email-verified linking prevents
duplicate/conflicting accounts (FR-010, US6 scenario 4) and account-takeover via unverified email.

**Alternatives rejected**: implicit flow (deprecated/insecure); linking on unverified email
(takeover risk); always creating a new account (duplicates).

---

## R8. RBAC (User / Admin)

**Decision**: A `role` column on `users` (enum-like: `user` default, `admin`), embedded in the
access JWT claims. Enforcement via a NestJS **`RolesGuard`** + **`@Roles('admin')`** decorator,
applied to `/admin/*` (and any admin-only) endpoints; a global `JwtAuthGuard` protects
everything except routes marked `@Public()`. UI hides admin controls for non-admins as a
convenience only. First admin is provisioned via the seed script / migration (documented in
quickstart).

**Rationale**: Standard, testable Nest pattern; role-in-JWT avoids a DB hit per request while the
Redis denylist (R4) handles revocation/role-change invalidation. Meets FR-024/025/026, SC-004.

**Alternatives rejected**: client-only role checks (insecure); per-request DB role lookups on
every call (unnecessary latency given short access tokens + denylist).

---

## R9. Onboarding & profile data storage

**Decision**: Extend the existing **`users`** table with additive, nullable columns:
`password_hash`, `role`, `email_verified`, `preferred_language`, `fitness_level`,
`experience_level`, `equipment TEXT[]`, `workout_days TEXT[]`, `dietary_preferences TEXT[]`,
`allergies TEXT[]`, `injuries TEXT[]`, `onboarding_completed_at`. The existing `goal` column
serves the "fitness goal". Onboarding completion state is derived from `onboarding_completed_at`
(null = not finished → resumable). Arrays use Postgres `TEXT[]` (Prisma `String[]`).

**Rationale**: The AI Context Engine reads `users` directly via `getProfile()`; keeping the data
in `users` means onboarding data flows into context with **no changes to Milestone 2**
(FR-018, FR-021, SC-005). Additive nullable columns keep the M2 seed and existing rows valid.
Partial onboarding answers are simply persisted as they are entered (resume support, FR-022).

**Alternatives rejected**: a separate `user_profiles`/`onboarding` table (would require changing
the Context Engine's profile source and joins for no benefit at this scale); a single JSONB blob
(loses queryability/validation and complicates the Context Engine).

**Note**: `data-model.md` will also expand the Context Engine profile source (optionally) to
surface the new onboarding fields; this is additive and does not change the mediation pipeline.

---

## R10. Rate limiting & abuse protection

**Decision**: Apply **`@nestjs/throttler`** to authentication-sensitive endpoints (login,
register, forgot-password, resend-verification, reset-password) with per-IP and per-account
limits, backed by Redis for distributed counting. Generic, non-revealing errors on throttle.

**Rationale**: Meets FR-029, SC-009; Redis is already available; throttler is the idiomatic Nest
solution.

**Alternatives rejected**: no rate limiting (credential-stuffing/brute-force exposure);
in-memory only counters (won't scale across instances).

---

## R11. Testing strategy

**Decision**:
- **Unit** (`test:unit`): `PasswordService` (argon2 hash/verify), `TokenService` (sign/verify,
  rotation, reuse detection), `RolesGuard`/`JwtAuthGuard`, `StubEmailProvider`, Google identity
  resolution/linking logic (pure functions), Zod DTO schemas.
- **Integration** (`test:integration`): full flows against Dockerized Postgres+Redis —
  register→verify→login→refresh→logout; forgot→reset (+ session revocation); expired/replayed
  refresh; RBAC allow/deny; account deletion (+ AI-memory removal); rate-limit trip.
- **Contract** (`test:contract`): every endpoint returns the `{ success, data }` / `{ success,
  error }` envelope and documented status codes; no secret/hash/token ever appears in responses.
- **Frontend**: Vitest + Testing Library unit tests for auth forms/validation; `jest-axe`
  a11y (0 violations) on login/register/verify/forgot/reset/onboarding/profile; RTL rendering
  checks (Arabic).

**Rationale**: Uses the harness already established in Milestone 2 (`api/` Jest projects) and
Milestone 1 (`web/` Vitest + jest-axe), keeping deterministic offline runs via the Stub email
provider. Directly validates the spec's success criteria (SC-002/003/004/006/007/008/009/011).

**Alternatives rejected**: manual-only verification (not repeatable); live-email/live-Google in
CI (flaky, non-deterministic, network-dependent).
