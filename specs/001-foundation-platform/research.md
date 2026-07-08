# Phase 0 Research: Foundation Platform (Milestone 1)

All Technical Context items were resolvable from the constitution, execution plan, and
design system, so there are **no open `NEEDS CLARIFICATION` items**. This document records
the key decisions, their rationale, and the alternatives considered so implementers do not
re-litigate them.

## Decision 1 — App Router with locale-segmented routing

- **Decision**: Use Next.js 16 App Router with a top-level dynamic `[locale]` segment
  (`/ar/...`, `/en/...`), `ar` as the default locale, and `(app)` / `(public)` route
  groups to separate protected and public areas.
- **Rationale**: Locale-in-path makes the Arabic-first + RTL requirement structural rather
  than incidental — the root layout sets `lang` and `dir` from the segment, links are
  locale-aware, and SEO/shareable deep links carry language. Route groups give the
  route-protection skeleton a clean seam without real auth.
- **Alternatives considered**: Cookie/Accept-Language-only locale (rejected: not
  shareable, weaker SEO, harder RTL SSR); Pages Router (rejected: constitution mandates
  App Router and server components).

## Decision 2 — Design tokens as CSS variables mapped into Tailwind

- **Decision**: Define every design-system value once as CSS custom properties in
  `globals.css` under `:root` (light) and `.dark` (dark), then map them into Tailwind's
  theme (`tailwind.config.ts`) so utilities like `bg-primary`, `text-muted`, `rounded-md`,
  `shadow-sm` resolve to tokens. Spacing uses the design system's 4px scale; radii, shadow,
  and motion durations are tokens too.
- **Rationale**: Single source of truth satisfies "no hardcoded values" (FR-007) and makes
  dark mode a variable swap (not inversion, per the design system). Tailwind utilities keep
  authoring fast while staying token-bound.
- **Alternatives considered**: Hardcoded Tailwind palette (rejected: drift, violates
  fidelity gate); CSS-in-JS (rejected: heavier runtime, weaker SSR, unnecessary given
  Tailwind + shadcn).

## Decision 3 — shadcn/ui (Radix) as the primitive base, re-skinned to tokens

- **Decision**: Generate components with shadcn/ui (Radix primitives underneath) and skin
  them exclusively with Coachak tokens; components are copied into `components/ui/` and
  owned by the repo.
- **Rationale**: Radix delivers accessibility (focus management, roles, keyboard) for
  Dialog/Drawer/Tabs/Tooltip out of the box, directly supporting the Accessibility gate;
  copy-in ownership lets us enforce the state matrix and token usage. Matches the execution
  plan's explicit shadcn/ui choice.
- **Alternatives considered**: MUI/Chakra (rejected: opinionated theming fights the design
  system, larger runtime); fully bespoke primitives (rejected: re-implementing a11y is slow
  and risky).

## Decision 4 — next-intl for internationalization

- **Decision**: Use `next-intl` with message catalogs `messages/ar.json` (source of truth)
  and `messages/en.json`, server-first message loading, and a typed message key setup.
- **Rationale**: First-class App Router + server-component support, locale routing helpers,
  and ICU formatting (important for Arabic pluralization/numerals). Enforces the
  "no hardcoded strings" requirement (FR-016) via a single access path.
- **Alternatives considered**: `react-i18next` (rejected: more client-oriented, heavier App
  Router integration); hand-rolled dictionary (rejected: no pluralization/formatting, easy
  to bypass).

## Decision 5 — RTL via CSS logical properties

- **Decision**: Author layout with logical properties (`ms-*`/`me-*`, `ps-*`/`pe-*`,
  `start`/`end`, `text-start`) and set `dir` on `<html>` from the locale; flip
  direction-implying icons based on direction.
- **Rationale**: Logical properties mirror automatically when `dir` flips, so a single
  codebase serves both directions (FR-017) without duplicated styles.
- **Alternatives considered**: Separate RTL stylesheet / `[dir=rtl]` overrides (rejected:
  duplication, drift); RTL PostCSS transform (rejected: unnecessary with logical
  properties and Tailwind's logical utilities).

## Decision 6 — Theme control (light/dark, system default)

- **Decision**: Use a theme controller (e.g., `next-themes`) that applies a `.dark` class,
  defaults to system preference, persists explicit choice, and avoids the unstyled-content
  flash via an inline pre-hydration script.
- **Rationale**: Meets FR-005 (system default + persistence, no inversion) and SC-004
  (≤350ms switch, 100% persistence) with a well-trodden, SSR-safe pattern.
- **Alternatives considered**: Custom context + effect (rejected: FOUC risk, reinvents a
  solved problem).

## Decision 7 — Server state (React Query) vs client state (Zustand)

- **Decision**: React Query owns all server-derived data (fetching, caching, retries,
  revalidation); Zustand owns cross-cutting client/UI state (theme, locale mirror, toast
  queue, session placeholder). No business logic in components (constitution IV).
- **Rationale**: Clear separation prevents the classic "everything in one global store"
  anti-pattern and gives consistent loading/error semantics for FR-020/022/024.
- **Alternatives considered**: Redux Toolkit (rejected: heavier boilerplate for this
  scope); Context-only (rejected: no caching/revalidation, prop-drilling).

## Decision 8 — Typed Axios client, `/api/v1`, standardized error envelope, refresh skeleton

- **Decision**: A single Axios instance with base URL `/api/v1` (from validated env),
  request/response interceptors that normalize all failures into a typed error envelope,
  and a refresh-token interceptor **skeleton** (401 → attempt refresh → retry once → else
  route to public entry). No real token issuance/storage this milestone.
- **Rationale**: Matches `API_SPEC.md` base URL and `/auth/refresh`; centralizes the
  friendly-error mapping (FR-022) and the route-protection behavior (FR-026) so features
  never handle raw errors. Skeleton keeps Milestone 3 unblocked without pre-committing to
  Supabase-vs-custom-JWT.
- **Alternatives considered**: Native `fetch` wrapper (viable, but Axios interceptors make
  the refresh/error-envelope seam cleaner); per-feature clients (rejected: duplication).

## Decision 9 — Motion within design-system rules

- **Decision**: Framer Motion for fade/slide/subtle-scale/progress only, durations
  150–350ms, `ease-out`, all gated behind `prefers-reduced-motion`.
- **Rationale**: Enforces the design system's allowed/forbidden animation lists and FR-032
  reduced-motion requirement centrally (shared motion presets).
- **Alternatives considered**: CSS transitions only (fine for simple cases; Framer retained
  for orchestrated shell/nav transitions); rich animation libraries (rejected: encourages
  forbidden effects).

## Decision 10 — Testing & quality-gate tooling

- **Decision**: Vitest + React Testing Library for unit/component, jest-axe for a11y
  assertions, Playwright for shell/RTL/theme E2E smoke; ESLint (incl. rules against raw
  hex and hardcoded strings where feasible) + Prettier + TypeScript strict; Husky +
  lint-staged (pre-commit) + commitlint (commit-msg); GitHub Actions running
  build/lint/typecheck/test.
- **Rationale**: Directly implements Story 5 and the Quality Gates principle; jest-axe and
  Playwright give automated coverage of the accessibility (SC-003) and RTL/theme (SC-002)
  guarantees.
- **Alternatives considered**: Jest (rejected: Vitest is faster and aligns with Vite/modern
  ESM); Cypress (Playwright chosen for better multi-browser + built-in trace).

## Decision 11 — Repository layout (`web/` now, `api/` later)

- **Decision**: Place the frontend in `web/` at repo root; reserve `api/` for the NestJS
  backend track. Husky and GitHub Actions live at repo root.
- **Rationale**: Clean monorepo-ready separation; CI can scope to `web/` now and extend to
  `api/` later without restructuring.
- **Alternatives considered**: Frontend at repo root (rejected: messy when the backend
  lands); full monorepo tooling like Turborepo/Nx now (deferred: unnecessary complexity for
  a single package this milestone).

## Resolved contradictions from the plan review

- **Auth provider (Supabase vs custom JWT)**: Deferred to Milestone 3. Milestone 1 builds
  only the route-protection skeleton and a session-placeholder store, so no provider
  decision is needed now.
- **TensorFlow Lite in the web stack**: Out of scope here (Vision AI is Milestone 6); the
  browser pipeline will use MediaPipe. Not part of this foundation.
