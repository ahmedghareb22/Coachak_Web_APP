# Contract: Role-Based Access Control (User / Admin)

**Feature**: `003-authentication-user-management`

## Roles

- **`user`** (default): standard app access — own profile, onboarding, workouts, AI, etc.
- **`admin`**: everything a user can do, plus admin-only endpoints (`/admin/*`).

The role is stored on `users.role` and embedded in the access-token claims (`role`). Role changes
take effect on next token refresh or immediately for a revoked/denylisted session (R4/R8).

## Enforcement primitives (NestJS)

- **`JwtAuthGuard`** (global): validates the access token, loads `AuthenticatedUser` onto the
  request, rejects missing/invalid/expired tokens with `401 UNAUTHORIZED`. Routes opt out with
  **`@Public()`** (used by register/login/refresh/verify/forgot/reset/google).
- **`RolesGuard`** + **`@Roles(...roles)`**: runs after `JwtAuthGuard`; if the route declares
  required roles and the user's role is not among them → `403 FORBIDDEN`.
- **`@CurrentUser()`**: parameter decorator exposing `{ id, email, role, emailVerified,
  sessionId }` — never secrets.

## Rules (normative)

1. **Server-side is the only enforcement.** Hiding admin nav/actions in the UI is a convenience;
   the guard is the security control (FR-025). Removing UI hiding must never grant access.
2. Every non-public endpoint requires a valid session; protected data is never returned to
   unauthenticated callers (FR-013, SC-002).
3. `/admin/*` endpoints (and any future admin capability) MUST carry `@Roles('admin')`.
4. `403 FORBIDDEN` responses expose **no** admin data or existence details.
5. Default role on registration/Google sign-up is `user`. Elevation to `admin` happens only via
   seed/migration or an explicit admin-only promotion action (out of scope UI here) — never via
   client-supplied input during register/login (mass-assignment guard: `role` is not accepted in
   `RegisterSchema`/`UpdateProfileSchema`).

## Verification (maps to SC-004)

- Unit: `RolesGuard` allows `admin`, denies `user`, denies missing role.
- Integration: seeded `admin` user reaches `GET /admin/users` (`200`); seeded `user` is denied
  (`403`); unauthenticated is `401`.
- Contract: `403`/`401` bodies contain no admin payload.
