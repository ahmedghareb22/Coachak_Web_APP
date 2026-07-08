# Feature Specification: Foundation Platform (Milestone 1)

**Feature Branch**: `001-foundation-platform`

**Created**: 2026-07-03

**Status**: Draft

**Input**: User description: "read COACHAK_WEB_EXECUTION_PLAN.md and create specification for MILESTONE 1: FOUNDATION PLATFORM"

## Overview

Milestone 1 establishes the technical and experiential foundation for the entire Coachak
web platform. It delivers a running, branded, bilingual (Arabic-first) application shell
with a reusable component library, theming (light/dark), a resilient data/error/loading
infrastructure, and the developer-experience guardrails (linting, formatting, commit
discipline, CI) that every later milestone depends on.

This milestone contains **no business logic, no AI features, and no workout features** —
only infrastructure. Its purpose is to make it impossible for later features to violate
the Coachak Design System, accessibility standards, or the Arabic-first mandate, because
those guarantees are baked into the foundation.

Scope is bounded to Epics 1.1–1.6 of the execution plan:

1. Project Setup
2. Styling Foundation
3. Component System
4. Application Layout (shell)
5. Application Infrastructure
6. Developer Experience

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Branded, Themeable Styling Foundation (Priority: P1)

As a **product team member (developer or designer)**, I need the application to render
with the Coachak Design System applied globally — approved colors, typography, spacing,
radii, and shadows exposed as reusable tokens — and to switch cleanly between light and
dark themes, so that every screen built afterward is visually consistent and on-brand by
default.

**Why this priority**: Design System Fidelity is the first non-negotiable constitutional
principle. Without a single source of design tokens and working theming, every subsequent
feature risks visual drift. This is the smallest slice that produces a visible, on-brand,
running application — the MVP of the foundation.

**Independent Test**: Launch the application, confirm the default background, surface,
text, and primary-action colors match the design system; toggle the theme and confirm the
full palette switches to the dark palette (not an inversion); confirm headings and body
text use the design-system type scale and fonts.

**Acceptance Scenarios**:

1. **Given** the application is loaded for the first time with no saved preference,
   **When** the user's system prefers dark mode, **Then** the app renders in the dark
   palette; otherwise it renders in the light palette.
2. **Given** the user is viewing any page, **When** they activate the theme switcher,
   **Then** the entire interface transitions to the other theme within one animation
   cycle and the choice persists across reloads.
3. **Given** a component consumes a color/spacing/typography value, **When** it is
   inspected, **Then** it references a named design token (never a hardcoded hex,
   arbitrary pixel value, or off-scale spacing).
4. **Given** numeric/metric content (e.g., a sample calorie or weight value), **When** it
   is rendered, **Then** it uses the designated numeric typeface.

---

### User Story 2 - Reusable UI Component Library (Priority: P1)

As a **developer building any Coachak screen**, I need a library of reusable, accessible,
state-complete UI components (Button, Card, Input, Dialog, Drawer, Tabs, Badge, Avatar,
Toast, Skeleton, Progress, Modal, Tooltip), so that I never re-create UI and every
interactive element is consistent, accessible, and design-system compliant.

**Why this priority**: The Component-Driven principle forbids duplicating UI, and the
shell (Story 3) is assembled from these components. Delivering the component set unlocks
all later UI work. It is P1 because the shell and every future feature depend on it.

**Independent Test**: Open a component showcase/catalog page and verify each component
renders all required states (default, hover, focus, disabled, loading, and error where
applicable), is keyboard operable, mirrors correctly in RTL, and honors both themes.

**Acceptance Scenarios**:

1. **Given** any interactive component, **When** it is navigated to with the keyboard,
   **Then** it shows a visible focus state and can be activated without a pointer.
2. **Given** a component that supports loading (e.g., Button, Card), **When** it is in a
   loading state, **Then** it displays a skeleton or inline loading affordance rather than
   a blank area or a bare spinner where a skeleton is appropriate.
3. **Given** the interface direction is RTL, **When** a component with directional layout
   (e.g., Input with leading icon, Drawer, Tabs) is rendered, **Then** its layout mirrors
   correctly and directional icons flip.
4. **Given** an Input component, **When** it is rendered, **Then** its label appears above
   the field (never using the placeholder as the label) and error/success states are
   visually and programmatically communicated.
5. **Given** each component, **When** measured for interactive hit area, **Then** touch
   targets are at least 44×44px and text/background contrast meets WCAG AA.

---

### User Story 3 - Bilingual, Responsive Application Shell (Priority: P2)

As an **end user**, I need a consistent application shell — header, primary navigation
(sidebar on desktop, bottom/drawer navigation on mobile), and footer — that works in both
Arabic (RTL) and English (LTR), is fully responsive, and lets me switch language and
theme, so that I can orient myself and reach any major area of the product quickly and
comfortably in my language.

**Why this priority**: Arabic-First Internationalization is a non-negotiable principle and
the primary market differentiator, and the shell is the frame every feature lives inside.
It is P2 because it composes Stories 1 and 2; it should be built once those exist but is
essential before any feature milestone.

**Independent Test**: Load the shell at mobile, tablet, and desktop widths in both Arabic
and English; confirm navigation adapts (sidebar ↔ bottom/drawer), the layout mirrors in
Arabic, the language and theme switchers work and persist, and every primary destination
is reachable within the navigation.

**Acceptance Scenarios**:

1. **Given** the app is set to Arabic, **When** any shell screen renders, **Then** the
   entire layout is mirrored (RTL), Arabic typography is applied, and all shell text is
   translated (no hardcoded English).
2. **Given** the user switches language, **When** the switch completes, **Then** the
   interface direction, fonts, and all copy update accordingly and the choice persists
   across reloads.
3. **Given** a viewport below the tablet breakpoint, **When** the shell renders, **Then**
   the desktop sidebar is replaced by mobile navigation (bottom tabs or drawer) and no
   important navigation is hidden without an accessible alternative.
4. **Given** any shell screen, **When** navigating by keyboard, **Then** all navigation
   controls are reachable and operable, with a logical focus order that respects reading
   direction.
5. **Given** any major destination, **When** the user starts from the home/shell, **Then**
   it is reachable within at most 3 interactions.

---

### User Story 4 - Resilient Application Infrastructure (Priority: P2)

As a **developer integrating with backend services**, I need a shared data-access layer
(typed API client with server-state caching), centralized client state management, global
error handling, a notification/toast system, standardized loading (skeleton) states, and
structured logging, so that features consume data and handle failures consistently instead
of each re-inventing these concerns.

**Why this priority**: Separation of concerns (no business logic in UI) and consistent
error/loading UX are constitutional requirements. This infrastructure is required before
any data-driven feature (Dashboard, Workouts, etc.) but is not visible on its own, so it
is P2.

**Independent Test**: Trigger a sample successful request (shows data), a failing request
(shows a friendly, actionable error and a toast, never a raw error or blame), and a slow
request (shows a skeleton loading state); confirm errors are logged in a structured form.

**Acceptance Scenarios**:

1. **Given** any data request fails, **When** the failure surfaces to the user, **Then**
   the message is friendly and actionable (never blames the user, never shows a raw stack
   trace) and offers a retry where appropriate.
2. **Given** a request is in flight, **When** its result is not yet available, **Then** the
   UI shows a skeleton placeholder rather than a blank screen or spinner (unless a spinner
   is unavoidable).
3. **Given** an authenticated area is requested by an unauthenticated visitor, **When**
   the route guard evaluates access, **Then** the visitor is redirected to a public entry
   point (authentication itself is out of scope; only the guard skeleton exists here).
4. **Given** any handled error, **When** it occurs, **Then** it is recorded by the logger
   in a structured, inspectable form.
5. **Given** a foreground/background action completes, **When** it finishes, **Then** the
   user receives an appropriate notification (success celebrated, warnings/info clear).

---

### User Story 5 - Developer Experience & Quality Gates (Priority: P3)

As a **contributor**, I need automated linting, formatting, type checking, commit-message
conventions, pre-commit checks, and a continuous-integration pipeline, so that low-quality
or non-compliant code cannot reach the main branch and the codebase stays consistent as
the team scales.

**Why this priority**: The Spec-Driven Quality Gates principle makes CI and clean
lint/type checks merge gates. It is P3 because it protects the work of Stories 1–4 but is
not itself user-facing; it can be finalized last within the milestone.

**Independent Test**: Attempt to commit code with a lint error, a formatting deviation, and
a non-conventional commit message; confirm each is blocked locally; open a pull request and
confirm CI runs build, lint, type check, and tests and blocks merge on failure.

**Acceptance Scenarios**:

1. **Given** a staged change with a linting or formatting violation, **When** the commit is
   attempted, **Then** the pre-commit checks block it until fixed.
2. **Given** a commit message that does not follow the agreed convention, **When** the
   commit is attempted, **Then** it is rejected with guidance.
3. **Given** a pull request, **When** CI runs, **Then** it executes build, lint, type
   check, and tests, and a failure in any blocks merge.
4. **Given** a fresh clone, **When** a new contributor follows the README/setup steps,
   **Then** they can install dependencies and run the app without undocumented steps.

---

### Edge Cases

- **No saved preferences**: The app must choose a sensible default theme (system
  preference) and default language, and must not crash or flash unstyled content.
- **Language/theme mismatch on shared links**: Opening a deep link must still apply the
  user's persisted (or default) language and theme.
- **Very small and very large viewports**: Layout must remain usable at the smallest
  supported mobile width and not stretch awkwardly beyond the maximum content width.
- **Long Arabic and long English strings**: Components must accommodate text expansion and
  bidirectional content without clipping or overflow.
- **Reduced-motion preference**: When the user requests reduced motion, non-essential
  animations must be minimized while functionality is preserved.
- **Offline / network loss**: Data requests must fail gracefully with a friendly,
  actionable message rather than a blank or broken screen.
- **Keyboard-only and screen-reader users**: All shell and component interactions must be
  fully operable and announced.

## Requirements *(mandatory)*

### Functional Requirements

**Project & Structure**

- **FR-001**: The system MUST provide a running web application built on the approved stack
  with strict type checking enabled and zero type or lint errors on a clean build.
- **FR-002**: The system MUST organize code feature-first, with shared UI primitives,
  infrastructure, and utilities separated from feature modules, and MUST support absolute
  imports/path aliases.
- **FR-003**: The system MUST manage configuration via environment variables with a
  documented, example configuration and no secrets committed to the repository.

**Design System & Theming**

- **FR-004**: The system MUST expose the Coachak Design System tokens (colors, typography
  scale, spacing scale, border radii, shadow levels, motion durations/curves) as globally
  available, reusable values.
- **FR-005**: The system MUST support light and dark themes using the design system's
  separate palettes (never color inversion), defaulting to the user's system preference
  and persisting an explicit user choice.
- **FR-006**: The system MUST apply the correct typefaces: Latin body/headings, Arabic
  typography for Arabic content, and the numeric typeface for metrics/analytics values.
- **FR-007**: The system MUST forbid hardcoded design values in components; only named
  tokens/scale values may be used.
- **FR-008**: The system MUST reserve the AI gradient exclusively for AI Coach surfaces
  (defined but not applied elsewhere in this milestone).

**Component Library**

- **FR-009**: The system MUST provide reusable components covering at minimum: Button,
  Card, Input, Dialog, Drawer, Tabs, Badge, Avatar, Toast, Skeleton, Progress, Modal,
  Tooltip.
- **FR-010**: Each component MUST implement its applicable states: default, hover, focus,
  disabled, loading, and error (where applicable).
- **FR-011**: All components MUST be operable by keyboard, expose accessible names/roles,
  meet WCAG AA contrast, and provide interactive targets of at least 44×44px.
- **FR-012**: All components MUST render correctly in both RTL and LTR and in both themes.
- **FR-013**: Inputs MUST display labels above the field (never placeholder-as-label) and
  MUST communicate validation state both visually and programmatically.
- **FR-014**: Icons MUST come from a single outline icon set at the design-system sizes
  (20px default, 24px navigation, 16px inline); mixing icon sets is prohibited.

**Application Shell & Internationalization**

- **FR-015**: The system MUST provide an application shell comprising a header, primary
  navigation (desktop sidebar with collapse; mobile bottom navigation or drawer), and
  footer, with the active destination highlighted.
- **FR-016**: The system MUST support Arabic and English, route all user-facing text
  through an internationalization layer, and contain no hardcoded user-facing strings.
- **FR-017**: The system MUST fully mirror layout for RTL and automatically flip
  direction-implying icons; the header MUST provide language and theme switchers.
- **FR-018**: The shell MUST be responsive across the defined breakpoints (mobile, tablet,
  laptop, desktop, wide) without hiding important navigation, and MUST respect the maximum
  content/reading widths.
- **FR-019**: Users MUST be able to reach any major destination within at most 3
  interactions, with no dead ends and a consistent way back.

**Infrastructure**

- **FR-020**: The system MUST provide a typed API client and a server-state layer that
  standardizes fetching, caching, and revalidation.
- **FR-021**: The system MUST provide centralized client-side state management for
  cross-cutting UI state (e.g., theme, language, session placeholder).
- **FR-022**: The system MUST provide global error handling that converts failures into
  friendly, actionable messages and never exposes raw errors or blames the user.
- **FR-023**: The system MUST provide a notification/toast system supporting success,
  warning, info, and error types, positioned per the design system.
- **FR-024**: The system MUST provide standardized loading states using skeleton loaders
  for cards, lists, charts, and content areas.
- **FR-025**: The system MUST provide structured logging for handled errors and key
  diagnostic events.
- **FR-026**: The system MUST provide an authentication/route-protection skeleton that
  redirects unauthenticated access away from protected routes (without implementing real
  authentication, which is a later milestone).

**Developer Experience & Quality Gates**

- **FR-027**: The system MUST enforce linting and formatting, with pre-commit checks that
  block violations locally.
- **FR-028**: The system MUST enforce a commit-message convention.
- **FR-029**: The system MUST provide a CI pipeline that runs build, lint, type check, and
  tests, and blocks merge on any failure.
- **FR-030**: The system MUST include a README/setup guide enabling a new contributor to
  install and run the app without undocumented steps.

**Cross-Cutting (Definition of Done)**

- **FR-031**: Every screen/surface delivered in this milestone MUST provide loading
  (skeleton), empty (instructive), and error (friendly, actionable) states where
  applicable.
- **FR-032**: All delivered UI MUST honor a reduced-motion preference by minimizing
  non-essential animation while preserving functionality.

### Key Entities *(client-side preferences and shell state)*

- **Theme Preference**: The user's chosen appearance (system default, light, or dark);
  persisted locally and applied on load.
- **Language Preference**: The user's chosen language (Arabic or English) and the derived
  layout direction (RTL/LTR); persisted locally and applied on load.
- **Navigation Destination**: A primary area of the product represented in the shell
  navigation (label, icon, target, active state) — placeholder destinations in this
  milestone, populated by later features.
- **Notification**: A transient message shown to the user (type, message, duration).
- **Session Placeholder**: A minimal representation of authenticated/unauthenticated state
  used only by the route-protection skeleton; not a real user session in this milestone.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The application shell loads and becomes interactive in under 2 seconds on a
  standard broadband connection.
- **SC-002**: 100% of delivered components render correctly in both Arabic (RTL) and
  English (LTR) and in both light and dark themes, verified against a component catalog.
- **SC-003**: The interface achieves at least a 95/100 automated accessibility score and
  meets WCAG AA contrast on all delivered surfaces.
- **SC-004**: Switching theme or language completes within one animation cycle (≤350ms)
  and the choice persists across reloads 100% of the time.
- **SC-005**: Any major navigation destination is reachable within at most 3 interactions
  from the shell home on every supported breakpoint.
- **SC-006**: 100% of user-facing strings in delivered surfaces are provided through the
  internationalization layer (zero hardcoded strings found in review).
- **SC-007**: 0 hardcoded design values (colors, spacing, radii) are found in delivered
  components during design review; all use design tokens.
- **SC-008**: A new contributor can go from a fresh clone to a running local app in under
  15 minutes following only the documented setup steps.
- **SC-009**: CI blocks 100% of pull requests that fail build, lint, type check, or tests.
- **SC-010**: Every interactive element meets the 44×44px minimum touch target and is
  fully keyboard operable.

## Assumptions

- **Stack is prescribed, not open**: Per the constitution and execution plan, the
  implementation uses Next.js 16 (App Router) with strict TypeScript, TailwindCSS with
  design tokens as CSS variables, shadcn/ui as the component base, React Query for
  server state, Zustand for client state, Framer Motion within the design-system motion
  rules, and Lucide icons. These are treated as fixed inputs rather than open decisions.
- **Arabic is the default language** and RTL is the default direction, with English as the
  secondary language, consistent with the Arabic-first mandate.
- **No real backend integration** is required in this milestone; the API client and
  route-protection guard are exercised against sample/placeholder endpoints and states.
- **Authentication is a skeleton only**; the real authentication provider and flows
  (Milestone 3) are explicitly out of scope, so the Supabase-vs-custom-JWT decision is not
  resolved here.
- **No business, AI, workout, or nutrition features** are included; navigation
  destinations are placeholders to be populated by later milestones.
- **Testing scope** for this milestone covers component/state behavior and the quality
  gates; comprehensive feature/E2E suites arrive with the features they cover.
- **Target users of this milestone** are primarily the product/engineering team (as the
  consumers of the foundation) plus end users experiencing the shell; both perspectives
  are reflected in the user stories.

## Dependencies

- **Coachak Design System** (`COACHAK_DESIGN_SYSTEM.md`) — the authoritative source for
  all tokens, components, states, and UX rules; MUST be followed for every surface.
- **Coachak Constitution** (`.specify/memory/constitution.md`) — governing principles and
  quality gates.
- **Execution Plan** (`COACHAK_WEB_EXECUTION_PLAN.md`) — Milestone 1 scope and epics.
- Downstream milestones (Auth, Dashboard, Workouts, etc.) depend on this milestone being
  complete and stable.

## Out of Scope

- Real authentication, authorization, and onboarding (Milestone 3).
- Any AI capability or the AI intelligence layer (Milestone 2).
- Dashboard, workout, vision, nutrition, coach, analytics, and community features
  (Milestones 4–10).
- Production deployment, monitoring, and launch hardening (Milestone 11).
- Backend/database implementation beyond the client-side API contract needed to exercise
  the data layer.
