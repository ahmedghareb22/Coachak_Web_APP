# Contract: HTTP API Client

**Owner**: `web/src/lib/api`
**Scope**: The shared, typed client every feature uses to talk to the Coachak backend.
This milestone builds the client, interceptors, error envelope, and refresh **skeleton**;
it does not implement real auth or call feature endpoints.

## Base

- **Base URL**: `NEXT_PUBLIC_API_BASE_URL`, default `/api/v1` (matches `API_SPEC.md`).
- **Transport**: Single Axios instance; JSON in/out; credentials strategy defined in
  Milestone 3 (skeleton assumes cookie/bearer seam without issuing tokens).
- **Timeouts**: Default 15s; network failure → `ApiError { status: 0, code: 'NETWORK' }`.

## Success envelope

Backend responses follow `API_SPEC.md`. The client returns `data` typed as `T`:

```json
{ "success": true, "data": { } }
```

Some documented endpoints return bare objects (e.g. `{ "userId": "uuid" }`); the client
normalizes both bare and enveloped success bodies to `T`.

## Normalized error (never leak raw errors)

Every failure is mapped to a single shape before reaching UI:

```ts
type ApiError = {
  status: number;      // HTTP status; 0 = network/offline
  code: 'NETWORK' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND'
      | 'VALIDATION' | 'RATE_LIMIT' | 'SERVER' | 'UNKNOWN';
  messageKey: string;  // i18n key -> friendly, non-blaming message
  details?: unknown;   // optional field-level validation info
  retryable: boolean;
};
```

**Mapping rules**

| Condition | code | retryable | messageKey (example) |
|-----------|------|-----------|----------------------|
| No response / timeout | `NETWORK` | true | `errors.network` |
| 400/422 | `VALIDATION` | false | `errors.validation` |
| 401 | `UNAUTHORIZED` | false | `errors.session_expired` |
| 403 | `FORBIDDEN` | false | `errors.forbidden` |
| 404 | `NOT_FOUND` | false | `errors.not_found` |
| 429 | `RATE_LIMIT` | true | `errors.rate_limit` |
| 5xx | `SERVER` | true | `errors.server` |
| other | `UNKNOWN` | true | `errors.unknown` |

- Messages are **friendly and actionable** and rendered via i18n (constitution: never
  blame the user, never show raw stack traces). Raw error detail goes to the logger only.

## Refresh + route-protection skeleton

On `401` for a protected request:

1. Attempt `POST /auth/refresh` **once** (no-op stub this milestone).
2. On refresh success → retry the original request once.
3. On refresh failure → set `SessionPlaceholder.status = 'unauthenticated'` and route the
   user to the public entry point.

No tokens are issued, stored, or validated in Milestone 1; the seam exists so Milestone 3
can plug in the real provider (Supabase vs custom JWT — deliberately undecided here).

## Request/response interceptors

- **Request**: attach locale header (`Accept-Language`), attach auth header placeholder,
  attach request id for tracing.
- **Response**: unwrap success envelope; on error, build `ApiError`, log it structured,
  and reject with the `ApiError`.

## React Query integration

- A shared `QueryClient` with sane defaults (retry only `retryable` errors, exponential
  backoff, `staleTime` per data class) is provided at the app root.
- Query/mutation error types are `ApiError`, so UI renders `messageKey` consistently and
  shows skeletons while `isLoading`.

## Out of scope (this milestone)

- Real calls to `/auth/*`, `/users/*`, `/workouts/*`, `/ai/*`, etc. Those arrive with their
  owning milestones. The client is validated against a mock/sample endpoint only.
