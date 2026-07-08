# Contract: Authentication Endpoints

**Feature**: `003-authentication-user-management` | Base URL: `/api/v1`

All responses use the Milestone 1 envelope the `web` API client already unwraps:
success → `{ "success": true, "data": <payload> }`; error → `{ "success": false, "error": {
"code": <AUTH_ERROR_CODE>, "message": <friendly, localized> } }`. Access tokens are returned in
the body for the client to send as `Authorization: Bearer`. The refresh token is set as an
**httpOnly, Secure, SameSite=Lax** cookie scoped to `/api/v1/auth` and is **never** in a body.

Error codes (mapped by the `AuthError` exception filter): `EMAIL_TAKEN`, `INVALID_CREDENTIALS`,
`EMAIL_NOT_VERIFIED`, `UNAUTHORIZED`, `FORBIDDEN`, `INVALID_TOKEN`, `TOKEN_EXPIRED`,
`TOKEN_CONSUMED`, `RATE_LIMITED`, `VALIDATION_ERROR`, `OAUTH_FAILED`. Messages are
enumeration-safe (FR-004, FR-008, SC-006).

---

## POST /auth/register  *(public, rate-limited)*

Request: `{ "email": string, "password": string, "fullName": string }` (Zod `RegisterSchema`).

- Creates an unverified `users` row (role `user`), hashes the password (argon2id), issues an
  email-verification token, sends the verification email (stub logs the link in dev).
- Response `201`: `{ "success": true, "data": { "userId": "uuid", "verificationRequired": true } }`.
- Duplicate email → same-shaped success-style response **without** revealing existence, OR a
  generic `EMAIL_TAKEN` only where enumeration is not possible; messaging kept uniform (SC-006).

## POST /auth/login  *(public, rate-limited)*

Request: `{ "email": string, "password": string }`.

- Verifies argon2 hash; enforces `emailVerified` per policy. On success creates a `sessions` row,
  sets the refresh cookie, returns the access token.
- Response `200`: `{ "success": true, "data": { "accessToken": string, "expiresIn": number,
  "user": { "id", "email", "fullName", "role", "onboardingCompleted": boolean } } }`.
- Wrong credentials → `401 INVALID_CREDENTIALS` (never says which field). Unverified →
  `403 EMAIL_NOT_VERIFIED` with resend hint.

## POST /auth/refresh  *(cookie-authenticated)*

- Reads the refresh cookie, validates against the `sessions` hash, applies **rotation + reuse
  detection** (R3/R4). Issues a new access token + new refresh cookie.
- Response `200`: `{ "success": true, "data": { "accessToken": string, "expiresIn": number } }`.
- Expired/revoked/reused → `401 TOKEN_EXPIRED`/`INVALID_TOKEN`; reuse also revokes the chain.
- This is the endpoint the existing `web/src/lib/api/client.ts` interceptor already calls on
  `UNAUTHORIZED`.

## POST /auth/logout  *(authenticated)*

- Revokes the current session (`revokedAt`, Redis denylist), clears the refresh cookie.
- Response `200`: `{ "success": true, "data": { "loggedOut": true } }`.

## POST /auth/logout-all  *(authenticated)*

- Revokes all of the user's sessions. Response `200`: `{ "success": true, "data": { "revoked":
  number } }`.

## POST /auth/verify-email  *(public)*

Request: `{ "token": string }`. Consumes the verification token (single-use, TTL), sets
`emailVerified = true`. Response `200`: `{ "success": true, "data": { "verified": true } }`.
Expired/consumed → `INVALID_TOKEN`/`TOKEN_CONSUMED`.

## POST /auth/resend-verification  *(public, rate-limited)*

Request: `{ "email": string }`. Issues a fresh verification token if applicable; **uniform
response** regardless of account existence/state.

## POST /auth/forgot-password  *(public, rate-limited)*

Request: `{ "email": string }`. Always responds `200` `{ "success": true, "data": { "sent": true
} }` regardless of whether the email exists (SC-006); issues a reset token + email when it does.

## POST /auth/reset-password  *(public, rate-limited)*

Request: `{ "token": string, "password": string }`. Consumes the reset token, updates the hash,
**revokes all sessions**. Response `200`: `{ "success": true, "data": { "reset": true } }`.
Expired/consumed → `TOKEN_EXPIRED`/`TOKEN_CONSUMED`.

## GET /auth/google  *(public)*

Redirects to Google's consent screen (Authorization Code flow).

## GET /auth/google/callback  *(public)*

- Exchanges the code, resolves the Google identity, applies the linking policy (match verified
  email → link; else create verified user), creates a session, sets the refresh cookie, and
  redirects into the app (onboarding for new users, product for returning).
- Google account with missing/unverified email → `OAUTH_FAILED` with a friendly message.

## GET /auth/sessions  *(authenticated)*

Response `200`: `{ "success": true, "data": { "sessions": SessionView[] } }` where `SessionView`
= `{ id, current, userAgent, ipAddress, createdAt, lastUsedAt, expiresAt }` (no token material).

## DELETE /auth/sessions/:id  *(authenticated)*

Revokes a specific session (must belong to the caller). Response `200`: `{ "success": true,
"data": { "revoked": true } }`; foreign session → `403 FORBIDDEN`.

---

### Cross-cutting guarantees

- No endpoint ever returns a password, password hash, or raw refresh/verification/reset token
  (SC-007). Structured logs redact these (reuse Milestone 2 Pino redaction).
- All auth endpoints validate input with Zod; invalid input → `422 VALIDATION_ERROR` with
  field-level, localized messages.
- Rate-limited endpoints return `429 RATE_LIMITED` when thresholds are exceeded (FR-029, SC-009).
