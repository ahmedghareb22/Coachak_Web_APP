# Phase 1 Data Model: Foundation Platform (Milestone 1)

This milestone has **no database and no domain data**. The "data model" here is the set of
**client-side entities and UI state** the foundation manages, plus the shared shapes the
API client exposes. Domain tables (`users`, `workouts`, …) in `DATABASE_SCHEMA.md` are
owned by later milestones and are intentionally out of scope.

## Client-Side Entities

### ThemePreference

Represents the user's chosen appearance. Persisted to `localStorage`, applied before
hydration to avoid flashing.

| Field | Type | Notes |
|-------|------|-------|
| `mode` | `'system' \| 'light' \| 'dark'` | Default `'system'`. |
| `resolved` | `'light' \| 'dark'` | Derived from `mode` + OS preference; drives the `.dark` class. |

- **Rules**: Default `system`; explicit choice persists across reloads (SC-004). Dark uses
  the design system's dark palette (never inversion).
- **State transitions**: `system → light → dark → system` via the theme switcher; OS change
  only affects `resolved` while `mode === 'system'`.

### LanguagePreference

The active locale and derived layout direction. Encoded in the URL locale segment and
mirrored to `localStorage` for default selection.

| Field | Type | Notes |
|-------|------|-------|
| `locale` | `'ar' \| 'en'` | Default `'ar'` (Arabic-first). |
| `dir` | `'rtl' \| 'ltr'` | Derived: `ar → rtl`, `en → ltr`. Set on `<html>`. |

- **Rules**: `ar` is default; changing locale updates URL segment, `dir`, fonts, and all
  copy, and persists (FR-016, FR-017, SC-006).

### NavigationDestination

A primary shell navigation entry. Placeholder set this milestone (real targets arrive with
their features).

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | Stable key. |
| `labelKey` | `string` | i18n message key (never literal text). |
| `icon` | `LucideIcon` | Outline icon, design-system size. |
| `href` | `string` | Locale-aware route. |
| `isActive` | `boolean` | Derived from current path. |
| `requiresAuth` | `boolean` | Consumed by the route-guard skeleton. |

- **Reference set** (from the design system IA / execution plan; placeholders): Dashboard,
  Workouts, Exercises, AI Coach, Nutrition, Analytics, Challenges, Profile, Settings.
- **Rules**: Any destination reachable in ≤3 interactions (FR-019, SC-005); active state
  highlighted; sidebar (desktop) ↔ bottom/drawer (mobile).

### Notification (Toast)

A transient user message.

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | Unique. |
| `type` | `'success' \| 'warning' \| 'info' \| 'error'` | Drives styling/icon. |
| `messageKey` | `string` | i18n key (+ optional interpolation values). |
| `durationMs` | `number` | Default 3000 (design system). |

- **Rules**: Positioned per design system (top-right web / top mobile); success celebrates,
  errors are friendly and never blaming (FR-022, FR-023).

### SessionPlaceholder

Minimal auth state for the route-protection skeleton only — **not** a real session.

| Field | Type | Notes |
|-------|------|-------|
| `status` | `'authenticated' \| 'unauthenticated' \| 'unknown'` | Defaults `'unknown'` then resolves to `'unauthenticated'` this milestone. |
| `redirectTo` | `string \| null` | Public entry to send guests to. |

- **Rules**: Protected routes with `requiresAuth` redirect `unauthenticated`/`unknown`
  users to a public entry (FR-026). No tokens are issued or stored yet.

## Shared API Shapes (client-facing)

Owned by `lib/api`; consumed by every future feature. Full contract in
`contracts/api-client.md`.

### ApiEnvelope<T> (success)

| Field | Type | Notes |
|-------|------|-------|
| `success` | `true` | Matches `API_SPEC.md` responses. |
| `data` | `T` | Feature payload. |

### ApiError (normalized failure)

| Field | Type | Notes |
|-------|------|-------|
| `status` | `number` | HTTP status (0 for network/offline). |
| `code` | `string` | Stable machine code (e.g., `NETWORK`, `UNAUTHORIZED`, `VALIDATION`, `SERVER`). |
| `messageKey` | `string` | i18n key for the friendly message shown to users. |
| `details` | `unknown \| null` | Optional field-level validation info. |
| `retryable` | `boolean` | Whether a retry affordance is offered. |

- **Rules**: Every failure the client surfaces is an `ApiError` (never a raw Axios error);
  UI maps `messageKey` through i18n; `401` triggers the refresh-then-guard skeleton.

## Environment Configuration (validated)

Parsed once via Zod in `config/env.ts`; missing/invalid values fail fast at startup.

| Variable | Type | Notes |
|----------|------|-------|
| `NEXT_PUBLIC_API_BASE_URL` | string (URL) | Defaults to `/api/v1`. |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `'ar' \| 'en'` | Defaults `'ar'`. |
| `NEXT_PUBLIC_APP_ENV` | `'development' \| 'staging' \| 'production'` | Controls logger verbosity. |

- **Rules**: No secrets committed; `.env.example` documents every variable (FR-003, SC-008).

## Relationships & Ownership

```text
config/env  ─┐
             ├─► lib/api (ApiEnvelope, ApiError, refresh skeleton)
stores/      ─┤       ▲
  theme  ───► ThemePreference        │ consumed by
  locale ───► LanguagePreference     │ every feature
  ui     ───► Notification queue     │ (later milestones)
  session ──► SessionPlaceholder ───► lib/auth route guard
config/navigation ─► NavigationDestination[] ─► components/layout shell
```

All entities are client-only and disappear/replace cleanly when real domain data and auth
land in later milestones; none of them encode business rules.
