# Contract: Frontend Auth Integration (web/)

**Feature**: `003-authentication-user-management`

Extends the Milestone 1 foundation (session store, API client refresh seam, i18n, design-system
components, route groups) — does not rebuild it.

## Routes & groups

Public auth screens under `app/[locale]/(public)/(auth)/`:
- `login`, `register`, `verify-email`, `forgot-password`, `reset-password`.

Protected screens under `app/[locale]/(app)/`:
- `onboarding` (multi-step, resumable wizard), `profile` (view/edit + active sessions + delete
  account). Existing `(app)` shell screens become truly protected.

## Route protection

- **`middleware.ts`**: compose auth-awareness with the existing `next-intl` middleware. Requests
  to `(app)` routes without an authenticated session redirect to `/{locale}/login?redirect=<path>`;
  after login the user is returned to `<path>` (FR-012). `(auth)` screens redirect **away** to the
  app if already authenticated. Presence of the refresh cookie is the coarse signal; the access
  token/`/users/me` confirms.
- Backend remains the real gate (FR-013); the middleware is UX, not security.

## State & data

- **`stores/session-store.ts`**: REPLACE the M1 placeholder (which defaulted to
  `authenticated`). New shape holds `status`, the in-memory `accessToken`, and `user`
  (`id, email, fullName, role, onboardingCompleted`). Access token lives in memory only (never
  localStorage); refresh cookie is httpOnly.
- **React Query hooks** in `features/auth/api/`: `useLogin`, `useRegister`, `useLogout`,
  `useMe`, `useUpdateProfile`, `useOnboarding`, `useUpdateOnboarding`, `useSessions`,
  `useRevokeSession`, `useForgotPassword`, `useResetPassword`, `useVerifyEmail`,
  `useDeleteAccount`. `useMe` is the session bootstrap on app load.
- **`lib/api/client.ts`**: keep the existing `UNAUTHORIZED`→`/auth/refresh`→retry interceptor;
  attach the in-memory access token as `Authorization: Bearer`; send cookies
  (`withCredentials: true`). On refresh failure → `setUnauthenticated()` and redirect to login.

## Post-auth routing

- After login/register-verify or Google callback: if `onboardingCompleted === false` → route to
  `/{locale}/onboarding`; else → the app home (FR-022, US3-4, US6-2/3).
- Onboarding wizard loads saved answers via `useOnboarding` and saves incrementally
  (`useUpdateOnboarding`) so a returning user resumes where they left off.

## Screen requirements (every auth/onboarding/profile screen)

Per constitution (Design System Fidelity, Arabic-First, Accessibility, Component-Driven):
- Fully localized Arabic + English via `next-intl`; correct RTL mirroring; **no hardcoded copy**
  (FR-027/028). New keys under `auth`, `onboarding`, `profile` namespaces in `messages/{en,ar}.json`.
- Built from existing shadcn/ui primitives (Button, Input, Form, Card, Modal, toast) using only
  approved design tokens; **AI gradient not used** (these are not AI surfaces).
- Forms via `react-hook-form` + Zod resolver; field-level, localized validation mirroring the
  backend Zod schemas; friendly, non-blaming error copy; encouraging success copy.
- Defined **loading (skeleton)**, **empty**, and **error** states; one primary action per screen.
- Accessibility: keyboard-navigable, visible focus, ARIA labels/`aria-invalid`, 44×44 targets,
  labels associated with inputs; passes `jest-axe` (0 violations) — a merge gate (SC-008).
- Password fields offer show/hide; strength feedback matches the backend policy.
- Google button starts the OAuth flow via `GET /api/v1/auth/google`.

## Tests

- Unit (Vitest + Testing Library): form validation, redirect logic, onboarding resume.
- a11y (`jest-axe`): login/register/verify/forgot/reset/onboarding/profile.
- RTL: Arabic rendering/direction on each screen.
