# Feature Specification: Authentication & User Management (Milestone 3)

**Feature Branch**: `003-authentication-user-management`

**Created**: 2026-07-04

**Status**: Draft

**Input**: User description: "read COACHAK_WEB_EXECUTION_PLAN.md and create a specification for
MILESTONE 3: AUTHENTICATION & USER MANAGEMENT"

## Overview

Milestone 3 turns Coachak from an anonymous shell into a **real, personalized, multi-device
product**. It is the entry point for every Coachak service: it lets a person securely create an
account, prove who they are, complete the onboarding that the AI platform needs to personalize
everything, manage their profile, control their active sessions, and be authorized (User vs
Admin) for what they may do.

This milestone connects three things already built:

- **Milestone 1** shipped a *route-protection skeleton* (redirect-only, no tokens, session
  placeholder). Milestone 3 replaces that skeleton with real authentication and real sessions.
- **Milestone 2** built the AI Intelligence Platform whose Context Engine expects a resolvable
  user identity plus profile, goals, and preferences. Milestone 3 is what produces that identity
  and the onboarding data the Context Engine reads.
- The **data contracts** (`API_SPEC.md` `/auth/*` + `/users/me`, `DATABASE_SCHEMA.md` `users`)
  define the shape this milestone implements and extends.

Scope is bounded to Epics 3.1–3.4 of the execution plan:

1. Authentication (register, login, logout, forgot/reset password, email verification, JWT +
   refresh, Google social login)
2. User Profile (identity + physical + fitness attributes, preferred language)
3. Onboarding (the personalization data the AI platform requires)
4. Authorization (Role-Based Access Control: User / Admin)

Both a secure backend (NestJS) and the bilingual, RTL-aware frontend screens (Next.js) are in
scope, because "a user can register and log in" is only true when the screens exist and obey the
design system, accessibility, and Arabic-first rules.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Register, Verify, and Sign In with Email (Priority: P1)

As a **new Arabic-speaking user**, I want to create an account with my email and password, verify
my email, and sign in, so that my fitness journey is saved to me and available on any device.

**Why this priority**: Without account creation and login there is no personalized product and
nothing else in the milestone (profile, onboarding, roles) can exist. This is the smallest slice
that delivers standalone value: a person can create a durable identity and get back into it.

**Independent Test**: Register a new account; confirm a verification step is required; verify the
email; sign in with the credentials; confirm an authenticated session is established and a page
reload keeps the user signed in. Confirm invalid credentials are rejected with a friendly,
non-revealing message.

**Acceptance Scenarios**:

1. **Given** a valid email and a password meeting the strength policy, **When** the user
   registers, **Then** an account is created and the user is told to verify their email before
   full access.
2. **Given** an unverified account, **When** the user completes email verification, **Then** the
   account becomes verified and the user can sign in.
3. **Given** a verified account, **When** the user signs in with correct credentials, **Then** an
   authenticated session is established and persists across reloads and app restarts until it
   expires or is revoked.
4. **Given** an email that is already registered, **When** the user tries to register again,
   **Then** they receive a friendly message that does not confirm or deny the account's existence
   in a way that enables enumeration.
5. **Given** wrong credentials, **When** the user attempts to sign in, **Then** access is denied
   with a friendly message that does not reveal which field was wrong.
6. **Given** all auth screens, **When** viewed in Arabic and English, **Then** they render fully
   translated, RTL-correct, accessible, and design-system compliant.

---

### User Story 2 - Session Persistence, Refresh, and Route Protection (Priority: P1)

As a **signed-in user**, I want my session to stay valid across devices and refresh
automatically, and I want protected areas to be reachable only when I'm authenticated, so that I
stay logged in seamlessly but my data stays private.

**Why this priority**: Authentication is only useful if the session is safe and durable and if
protected routes actually enforce it. This directly completes the Milestone 1 route-protection
skeleton and is what every later feature relies on. It is P1 alongside Story 1.

**Independent Test**: Sign in; access a protected route successfully; let the short-lived access
credential expire and confirm the session refreshes automatically without forcing re-login;
attempt to access a protected route while unauthenticated and confirm redirect to sign-in;
confirm an expired/'invalid refresh forces a clean re-login.

**Acceptance Scenarios**:

1. **Given** an authenticated session, **When** the short-lived access credential expires,
   **Then** the session is refreshed automatically and the user continues without interruption.
2. **Given** an unauthenticated visitor, **When** they request a protected route, **Then** they
   are redirected to sign-in and returned to their intended destination after signing in.
3. **Given** a refresh credential that is expired, revoked, or invalid, **When** a refresh is
   attempted, **Then** it fails safely and the user is asked to sign in again.
4. **Given** a signed-in user, **When** they sign out, **Then** their session is ended and the
   refresh credential can no longer be used to obtain new access.
5. **Given** protected backend endpoints, **When** called without a valid session, **Then** they
   respond with a typed unauthorized error and never return protected data.

---

### User Story 3 - Complete Onboarding for AI Personalization (Priority: P1)

As a **newly registered user**, I want to be guided through onboarding that collects my fitness
goal, experience, equipment, available days, dietary preferences, allergies, and injuries, so
that the AI coach can personalize everything for me from day one.

**Why this priority**: The product's core promise ("a coach that understands me") depends on this
data reaching the Milestone 2 Context Engine. The execution plan's own acceptance criterion is
"the AI Context Engine receives complete onboarding data." It is P1 because personalization is
the product's reason to exist, and a fresh account is incomplete without it.

**Independent Test**: As a new user, complete the onboarding flow; confirm each required item is
captured; confirm the data is persisted to the user and is retrievable in the exact shape the
Context Engine consumes; confirm a returning user who finished onboarding is not asked again, and
one who abandoned it can resume.

**Acceptance Scenarios**:

1. **Given** a new verified account, **When** the user finishes onboarding, **Then** fitness goal,
   experience level, equipment availability, workout days, dietary preferences, allergies, and
   injuries are all captured and persisted.
2. **Given** completed onboarding, **When** the AI platform assembles context for that user,
   **Then** the onboarding data is available to it (profile, goals, preferences populated, not
   known-empty).
3. **Given** a user who abandons onboarding midway, **When** they return, **Then** they resume
   where they left off without losing prior answers.
4. **Given** a user who completed onboarding, **When** they sign in again, **Then** they are taken
   to the product (not re-onboarded), and can later edit these answers from their profile.
5. **Given** the onboarding screens, **When** viewed in Arabic/English, **Then** they are fully
   localized, RTL-correct, accessible, with one primary action per step and progress indication.

---

### User Story 4 - Manage Profile & Preferences (Priority: P2)

As a **signed-in user**, I want to view and update my profile — name, age, gender, height, weight,
fitness level, activity level, goal, and preferred language — so that my information stays
accurate and the app (and coach) adapt to changes.

**Why this priority**: Profile management is essential for a durable product and keeps the AI
personalization accurate over time, but it depends on identity (Stories 1–2) and overlaps with
onboarding (Story 3), so it is P2.

**Independent Test**: As a signed-in user, open the profile; confirm current values display; edit
each field with valid and invalid inputs; confirm valid changes persist and reload correctly and
invalid inputs are rejected with friendly, localized validation; confirm changing preferred
language updates the app language.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they open their profile, **Then** their current values are
   shown for all fields defined by the profile contract.
2. **Given** an edit with valid values, **When** saved, **Then** the change persists and is
   reflected on reload and to the AI platform.
3. **Given** an edit with invalid values (e.g., impossible height/weight), **When** submitted,
   **Then** it is rejected with a specific, friendly, localized validation message.
4. **Given** a change to preferred language, **When** saved, **Then** the interface reflects the
   new language and direction, and the preference is remembered.

---

### User Story 5 - Password Recovery (Priority: P2)

As a **user who forgot my password**, I want to request a reset and set a new password securely,
so that I can regain access without losing my account.

**Why this priority**: Account recovery is important for retention and trust, but the product is
usable for new/known users without it, so it is P2.

**Independent Test**: Request a password reset for a known account; confirm a time-limited,
single-use recovery mechanism is issued; complete the reset with a compliant new password;
confirm the old password no longer works and the new one does; confirm expired/used recovery
links are rejected; confirm requesting reset for an unknown email does not reveal whether it
exists.

**Acceptance Scenarios**:

1. **Given** a registered account, **When** the user requests a password reset, **Then** a
   time-limited, single-use recovery mechanism is issued through their email.
2. **Given** a valid recovery mechanism, **When** the user sets a new compliant password, **Then**
   the password is updated and the old one stops working.
3. **Given** an expired or already-used recovery mechanism, **When** a reset is attempted, **Then**
   it is rejected with a friendly, localized message.
4. **Given** an unknown email, **When** a reset is requested, **Then** the response does not reveal
   whether an account exists.
5. **Given** a successful password change, **When** it completes, **Then** existing sessions are
   handled per policy (e.g., other sessions may be invalidated) and the user is informed.

---

### User Story 6 - Sign in with Google (Priority: P2)

As a **user who prefers social login**, I want to sign in with my Google account, so that I can
get started quickly without creating another password.

**Why this priority**: Social login reduces sign-up friction and is an explicit deliverable, but
email/password (Story 1) already delivers the core capability, so it is P2.

**Independent Test**: Start Google sign-in; complete the external consent; confirm an
authenticated Coachak session is established; confirm a first-time Google user is routed into
onboarding; confirm a returning Google user lands in the product; confirm a Google identity and
an email/password identity for the same email are handled by a defined policy (no duplicate
conflicting accounts).

**Acceptance Scenarios**:

1. **Given** a user choosing Google sign-in, **When** they complete Google consent, **Then** a
   Coachak session is established just like email sign-in.
2. **Given** a first-time Google user, **When** they authenticate, **Then** an account is created
   and they are routed into onboarding.
3. **Given** a returning Google user who onboarded, **When** they authenticate, **Then** they land
   in the product.
4. **Given** an email already registered via password, **When** the same email signs in with
   Google, **Then** the system follows a defined account-linking/collision policy rather than
   creating a conflicting duplicate.

---

### User Story 7 - Role-Based Access Control (User / Admin) (Priority: P3)

As the **platform**, I must distinguish Users from Admins and enforce that only Admins can reach
admin capabilities, so that administrative surfaces and data are protected.

**Why this priority**: RBAC is required for safety and for the admin surfaces referenced in
`API_SPEC.md` (`/admin/*`), but the mainstream user experience (Stories 1–6) works before admin
tooling exists, so it is P3.

**Independent Test**: As a normal User, attempt to access an admin-only capability and confirm it
is denied (both UI and API); as an Admin, confirm access is granted; confirm role is enforced
server-side, not just hidden in the UI.

**Acceptance Scenarios**:

1. **Given** a user with the User role, **When** they attempt an Admin-only action or route,
   **Then** it is denied with a typed forbidden error and no admin data is exposed.
2. **Given** a user with the Admin role, **When** they access admin capabilities, **Then** access
   is granted.
3. **Given** any admin capability, **When** enforcement is checked, **Then** it is enforced on the
   server (authorization is never client-only).
4. **Given** the UI, **When** a non-admin views it, **Then** admin-only navigation/actions are not
   shown, but hiding them is a convenience, not the security control.

---

### Edge Cases

- **Duplicate registration / account enumeration**: responses must not let an attacker discover
  which emails are registered (register, login, and password-reset messaging).
- **Unverified user tries to sign in**: handled per policy (blocked or limited) with a clear path
  to resend verification; verification links expire and are single-use.
- **Expired/replayed/tampered tokens**: rejected safely; a stolen refresh credential must be
  revocable (logout / password change / session revoke).
- **Concurrent sessions on multiple devices**: supported; each can be listed and individually
  revoked; sign-out on one device does not silently kill all unless policy says so.
- **Brute-force / credential stuffing**: repeated failed attempts are rate-limited or throttled;
  the friendly error never reveals which field failed.
- **Google account with no email / unverified Google email / email collision** with an existing
  password account: resolved by a defined linking/collision policy.
- **Password reset for non-existent account**: same response as for an existing account.
- **Onboarding abandoned midway / partially completed**: user can resume; the AI platform treats
  still-missing items as known-absent (Milestone 2 cold-start) rather than erroring.
- **Invalid profile values** (impossible age/height/weight, unsupported language): rejected with
  localized field-level validation.
- **Privacy / data deletion**: a user can request account deletion; on deletion, their auth
  identity and personal data are removed or anonymized (coordinated with Milestone 2 memory
  deletion).
- **RTL correctness**: all auth/onboarding/profile flows mirror correctly in Arabic.

## Requirements *(mandatory)*

### Functional Requirements

**Authentication (US1, US2, US5, US6)**

- **FR-001**: The system MUST let a person register with email and a password that meets a defined
  strength policy.
- **FR-002**: The system MUST require email verification and MUST issue time-limited, single-use
  verification mechanisms; users MUST be able to request a new one.
- **FR-003**: The system MUST authenticate a verified user by email and password and establish an
  authenticated session on success.
- **FR-004**: The system MUST reject invalid credentials with a friendly, localized message that
  does not reveal which field was incorrect and does not enable account enumeration.
- **FR-005**: The system MUST issue a short-lived access credential and a longer-lived refresh
  credential, and MUST refresh the session automatically when the access credential expires.
- **FR-006**: The system MUST rotate refresh credentials on use and MUST be able to revoke them
  (on logout, password change, or session revocation).
- **FR-007**: The system MUST let a user sign out, after which the associated refresh credential
  can no longer obtain new access.
- **FR-008**: The system MUST let a user request a password reset and complete it via a
  time-limited, single-use recovery mechanism, without revealing whether an email is registered.
- **FR-009**: The system MUST support Google social login that results in the same kind of
  authenticated session as email sign-in.
- **FR-010**: The system MUST apply a defined account-linking/collision policy when a Google
  identity and an email/password identity share an email address.

**Session & Route Protection (US2)**

- **FR-011**: The system MUST protect designated frontend routes and backend endpoints so they are
  accessible only to authenticated users, replacing the Milestone 1 redirect-only skeleton.
- **FR-012**: The system MUST redirect unauthenticated users from protected routes to sign-in and
  return them to their intended destination afterward.
- **FR-013**: Protected backend endpoints MUST return a typed unauthorized error (never protected
  data) when called without a valid session.
- **FR-014**: The system MUST let a user view their active sessions and revoke them individually,
  and MUST support concurrent multi-device sessions.
- **FR-015**: The system MUST store credentials securely (passwords hashed with a strong,
  salted algorithm) and MUST never expose secrets, tokens, or password hashes to the client
  beyond what a session requires.

**User Profile (US4)**

- **FR-016**: The system MUST persist a user profile containing at least: name, age, gender,
  height, weight, fitness level, activity level, goal, and preferred language.
- **FR-017**: The system MUST let a signed-in user view and update their profile, validating each
  field and rejecting invalid values with localized, field-level messages.
- **FR-018**: The system MUST expose the profile to the AI platform in the shape its Context
  Engine consumes (profile, goals, preferences, language).
- **FR-019**: Changing preferred language MUST update the interface language and direction and MUST
  be remembered across sessions and devices.

**Onboarding (US3)**

- **FR-020**: The system MUST guide a new user through onboarding that collects: fitness goal,
  experience level, equipment availability, workout days, dietary preferences, allergies, and
  injuries.
- **FR-021**: The system MUST persist onboarding data and make it available to the AI Context
  Engine (satisfying the plan's "Context Engine receives complete onboarding data").
- **FR-022**: The system MUST let a user resume incomplete onboarding without losing prior answers,
  and MUST not re-onboard a user who has completed it.
- **FR-023**: The system MUST let a user later edit onboarding-derived answers from their profile.

**Authorization / RBAC (US7)**

- **FR-024**: The system MUST support at least two roles — User and Admin — and MUST assign every
  account a role (default User).
- **FR-025**: The system MUST enforce role-based access on the server for every admin-only
  capability; UI hiding of admin controls is a convenience only, not the enforcement.
- **FR-026**: Admin-only endpoints MUST return a typed forbidden error to non-admins and expose no
  admin data.

**Cross-cutting (i18n, accessibility, resilience, privacy)**

- **FR-027**: All auth, onboarding, and profile screens MUST be fully localized (Arabic + English),
  RTL-correct, accessible (keyboard, focus, ARIA, 44×44 targets, WCAG AA), and design-system
  compliant, with loading/empty/error states and one primary action per screen.
- **FR-028**: All user-facing copy MUST come from the i18n layer; error copy MUST be friendly and
  never blame the user; success copy MUST be encouraging.
- **FR-029**: Authentication-sensitive actions (login, register, password reset, verification
  resend) MUST be rate-limited/throttled to resist brute-force and abuse.
- **FR-030**: The system MUST let a user request account deletion; on deletion, their
  authentication identity and personal data MUST be removed or anonymized, coordinated with the AI
  memory deletion capability from Milestone 2.
- **FR-031**: All inputs MUST be validated at the boundary (client and server); the server is the
  source of truth and MUST never trust client-only validation.
- **FR-032**: Authentication and authorization decisions and security-relevant events (sign-in,
  failure, lockout, password change, role change) MUST be logged without storing raw secrets.

### Key Entities *(data involved)*

- **User Account**: The authentication identity — email, verification status, hashed password
  (for email accounts), linked social identities, role (User/Admin), timestamps. Extends the
  existing `users` table and its `/users/me` contract.
- **User Profile**: Personal + fitness attributes (name, age, gender, height, weight, fitness
  level, activity level, goal, preferred language). Consumed by the AI Context Engine.
- **Onboarding Data**: Fitness goal, experience level, equipment availability, workout days,
  dietary preferences, allergies, injuries, plus completion state (in-progress / complete).
- **Session**: A device-bound authenticated session with an associated refresh credential,
  issued/rotated/revoked, listable and individually revocable, with device/created/last-used
  metadata.
- **Verification / Recovery Token**: Time-limited, single-use mechanisms for email verification
  and password reset.
- **Role**: The authorization level (User / Admin) governing access to protected capabilities.
- **Social Identity (Google)**: A linked external identity mapped to a User Account under the
  linking/collision policy.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can go from landing to a verified, signed-in account in under 3 minutes,
  with email verification required.
- **SC-002**: 100% of protected frontend routes and backend endpoints deny access to
  unauthenticated requests (0 protected resources reachable without a valid session).
- **SC-003**: Sessions refresh automatically so that a normally active user is not forced to
  re-authenticate before the refresh credential's lifetime elapses; expired/revoked refresh
  credentials force re-login in 100% of cases.
- **SC-004**: 100% of admin-only capabilities are denied to User-role accounts and allowed to
  Admin-role accounts, enforced server-side.
- **SC-005**: 100% of users who complete onboarding have their onboarding data available to the AI
  Context Engine (verified by assembling context and seeing populated, non-empty categories).
- **SC-006**: Authentication responses do not enable account enumeration — register, login, and
  password-reset messaging is indistinguishable for existent vs non-existent emails in tests.
- **SC-007**: Passwords are stored only as strong salted hashes; no endpoint or log ever returns a
  password, hash, or raw token (verified by review and automated checks).
- **SC-008**: All auth/onboarding/profile screens pass automated accessibility checks (0
  violations) and render correctly in both Arabic (RTL) and English (LTR).
- **SC-009**: Repeated failed sign-in attempts are throttled/rate-limited within a defined
  threshold (verified by test).
- **SC-010**: A returning user's session persists across reload and app restart (until expiry or
  revocation) in 100% of sampled cases.
- **SC-011**: A user who requests account deletion has their auth identity and personal data
  removed/anonymized, and their AI memory removed, in 100% of cases.

## Assumptions

- **Auth approach (decision flagged for planning)**: The execution plan's Spec-Kit prompt names
  "Supabase Auth", while the Coachak Constitution's approved stack specifies **JWT with
  refresh-token rotation, Google social login, and RBAC (User/Admin)**, with Supabase reserved for
  **Storage**. This spec is written **capability-first** so it is valid under either approach. The
  assumed default (pending confirmation in `/speckit.plan`) is **custom NestJS JWT authentication
  with refresh-token rotation + Google OAuth + RBAC**, consistent with the constitution and with
  the `/auth/*` endpoints already documented in `API_SPEC.md`; a hosted provider (e.g., Supabase
  Auth) remains an acceptable implementation if it satisfies every requirement here. This is the
  one genuine contradiction between source documents and should be resolved during planning.
- **Builds on Milestone 1**: The redirect-only route-protection skeleton, `(app)`/`(public)`
  route groups, session store, i18n, and design-system components already exist and will be
  extended (not rebuilt).
- **Feeds Milestone 2**: The AI Context Engine already reads profile/goals/preferences; this
  milestone's job is to *produce* real identity + profile + onboarding data in the shapes it
  expects. Onboarding fields beyond the current `users` columns imply a schema extension
  (documented in planning/data-model).
- **Stack is prescribed**: Next.js 16 frontend + NestJS backend + PostgreSQL + Zod validation, per
  the constitution; email delivery uses a transactional email capability (provider chosen in
  planning). These are fixed inputs, kept in Assumptions/Dependencies rather than requirements.
- **Email delivery exists**: A mechanism to send verification and password-reset emails is
  available; its specific provider is an implementation decision.
- **Admin provisioning**: How the first Admin is created (e.g., seed/migration/manual promotion) is
  an operational detail resolved in planning; this spec only requires that the roles exist and are
  enforced.
- **Legal/compliance** (password policy specifics, data-retention windows, regional privacy
  obligations) will be confirmed in planning; the spec requires secure defaults and deletion.

## Dependencies

- **Coachak Constitution** (`.specify/memory/constitution.md`) — approved auth stack (JWT +
  refresh rotation, Google login, RBAC), Arabic-first, accessibility, quality gates.
- **Execution Plan** (`COACHAK_WEB_EXECUTION_PLAN.md`) — Milestone 3 goal, deliverables, epics,
  Definition of Done, and the (conflicting) Supabase Auth mention.
- **Data contracts** — `API_SPEC.md` (`/auth/register|login|refresh|logout`, `/users/me`,
  `/admin/*`) and `DATABASE_SCHEMA.md` (`users` table) that this milestone implements and extends.
- **Milestone 1 foundation** — route-protection skeleton, session placeholder store, i18n,
  design-system components, API client with the refresh/route-guard seam.
- **Milestone 2 AI platform** — consumes the identity, profile, and onboarding data produced here;
  account deletion coordinates with its memory-deletion capability.

## Out of Scope

- Feature screens that consume auth (dashboard, workouts, nutrition, AI chat) — later milestones.
- Full admin console UI and admin analytics beyond enforcing RBAC on admin endpoints (the admin
  product surface is its own later scope; here we only guarantee role enforcement).
- Additional social providers beyond Google (e.g., Apple, Facebook) — future.
- Multi-factor authentication, passkeys/WebAuthn, and enterprise SSO — future enhancements.
- Subscriptions/billing identity and trainer/gym account types — later milestones (Phase 2+ tables
  in `DATABASE_SCHEMA.md`).
- Production launch hardening and infrastructure (Milestone 11).
