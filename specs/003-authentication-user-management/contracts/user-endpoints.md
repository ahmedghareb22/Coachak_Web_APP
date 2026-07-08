# Contract: User Profile & Onboarding Endpoints

**Feature**: `003-authentication-user-management` | Base URL: `/api/v1`

Same envelope as auth endpoints. All routes below require a valid access token
(`Authorization: Bearer`) unless stated; unauthenticated → `401 UNAUTHORIZED` (FR-013).

---

## GET /users/me  *(authenticated)*

Returns the caller's profile. Response `200`:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "Ahmed",
    "age": 28,
    "gender": "male",
    "heightCm": 180,
    "weightKg": 85,
    "goal": "muscle_gain",
    "activityLevel": "moderate",
    "fitnessLevel": "intermediate",
    "preferredLanguage": "ar",
    "role": "user",
    "emailVerified": true,
    "onboardingCompleted": true
  }
}
```

Never returns `passwordHash` or any token (SC-007).

## PUT /users/me  *(authenticated)*

Request (partial, `UpdateProfileSchema`) — extends the `API_SPEC.md` example with identity/
locale fields:

```json
{
  "fullName": "Ahmed",
  "age": 28,
  "gender": "male",
  "heightCm": 180,
  "weightKg": 85,
  "goal": "muscle_gain",
  "activityLevel": "moderate",
  "fitnessLevel": "intermediate",
  "preferredLanguage": "ar"
}
```

- Server-validates ranges (age 13–120, height 50–260, weight 20–400, `preferredLanguage ∈
  {ar,en}`); invalid → `422 VALIDATION_ERROR` with localized field messages (FR-017, US4-3).
- On success returns the updated profile (same shape as `GET /users/me`). Changing
  `preferredLanguage` is authoritative for the UI locale (FR-019).

## GET /users/me/onboarding  *(authenticated)*

Returns onboarding answers + derived state, for resume/skip logic:

```json
{
  "success": true,
  "data": {
    "goal": "muscle_gain",
    "experienceLevel": "beginner",
    "equipment": ["dumbbells", "bodyweight"],
    "workoutDays": ["sun", "tue", "thu"],
    "dietaryPreferences": ["halal"],
    "allergies": ["peanuts"],
    "injuries": [],
    "completed": true,
    "missing": []
  }
}
```

## PUT /users/me/onboarding  *(authenticated)*

Request (partial, `UpdateOnboardingSchema`) — supports incremental save so a user can resume
(FR-022):

```json
{
  "goal": "muscle_gain",
  "experienceLevel": "beginner",
  "equipment": ["dumbbells"],
  "workoutDays": ["sun", "tue", "thu"],
  "dietaryPreferences": ["halal"],
  "allergies": ["peanuts"],
  "injuries": []
}
```

- Persists provided fields; when all required onboarding items are present, sets
  `onboardingCompletedAt` (marks complete). Returns the same shape as `GET`.
- Guarantee: after completion, the AI **Context Engine** sees populated, non-empty categories
  for that user (FR-021, SC-005) — verified by assembling context.

## DELETE /users/me  *(authenticated)*

Account deletion (FR-030, SC-011).

- Revokes all sessions, deletes/anonymizes the `users` row and personal data, and **removes the
  user's AI memory** by invoking the Milestone 2 `MemoryEngineService.deleteAllForUser(userId)`
  (which also invalidates the Context Engine cache). Cascades remove `sessions`,
  `social_identities`, `auth_tokens`.
- Response `200`: `{ "success": true, "data": { "deleted": true } }`.

---

## Admin (RBAC-protected — see rbac.md)

The `API_SPEC.md` admin routes are enforced here via `@Roles('admin')`:

- `GET /admin/users` — list users (admin only).
- `GET /admin/analytics` — platform analytics (admin only).
- `POST /admin/exercises` — admin content management (admin only).

Non-admin caller → `403 FORBIDDEN`, no admin data exposed (FR-026, SC-004). Full admin product
UI is out of scope for this milestone; only role enforcement on these endpoints is in scope.
