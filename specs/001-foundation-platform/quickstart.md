# Quickstart & Validation Guide: Foundation Platform (Milestone 1)

This guide proves the foundation works end-to-end. It is a **validation/run guide**, not
implementation code — component/service bodies live in the implementation phase and
`tasks.md`. See `contracts/` and `data-model.md` for shapes referenced below.

## Prerequisites

- Node.js 20 LTS and a package manager (pnpm recommended; npm acceptable).
- A modern browser.

## Setup

```bash
cd web
cp .env.example .env.local        # fill NEXT_PUBLIC_* (defaults target /api/v1, locale ar)
pnpm install
pnpm dev                          # start the app
```

Expected: app boots and the shell is interactive in **under 2 seconds** (SC-001), with no
flash of unstyled/incorrectly-themed content.

## Validation scenarios

### 1. Design system + theming (US1)

1. Open the app; confirm background/surface/text/primary colors match the light palette in
   `contracts/design-tokens.md`.
2. Toggle the theme switcher → full UI switches to the **dark palette** (not inversion),
   within ≤350ms; reload → choice persists (SC-004).
3. With no saved preference and OS in dark mode, first load renders dark.
4. Inspect any sample metric value → rendered in the numeric font (Space Grotesk).

**Pass**: tokens applied, theme persists, numeric font used, no hardcoded colors in review
(SC-007).

### 2. Component library + accessibility (US2)

1. Visit the dev-only showcase route (`/[locale]/_showcase`).
2. For each component, confirm all applicable states render: default, hover, focus,
   disabled, loading, error.
3. Tab through the page → every interactive element has a visible focus ring and is
   operable without a mouse; targets are ≥44×44px (SC-010).
4. Run the automated checks:

```bash
pnpm test:unit        # Vitest + RTL component tests
pnpm test:a11y        # jest-axe: 0 violations on showcase
pnpm test:e2e         # Playwright: RTL + theme smoke
```

**Pass**: showcase renders 100% correctly in both themes and directions (SC-002); a11y
score ≥95 with 0 axe violations (SC-003).

### 3. Bilingual shell + RTL (US3)

1. Load `/ar` → layout is fully mirrored (RTL), Arabic fonts applied, all shell text in
   Arabic (no English literals).
2. Switch language to English → URL becomes `/en`, direction flips to LTR, fonts and copy
   update, choice persists.
3. Resize to mobile width → sidebar becomes bottom nav/drawer; no primary destination is
   lost.
4. From the shell home, confirm any major destination is reachable in ≤3 interactions
   (SC-005).

**Pass**: RTL/LTR both correct, 100% strings via i18n (SC-006), responsive nav adapts.

### 4. Infrastructure: data, errors, loading (US4)

1. Trigger the sample query against a mock endpoint → shows a **skeleton** while loading,
   then data.
2. Force a failure (offline or mock 500) → a **friendly, actionable** message appears
   (never a raw error, never blames the user) with a retry where applicable; a toast fires.
3. Visit a protected route while unauthenticated → redirected to the public entry point
   (route-guard skeleton, FR-026).
4. Confirm the failure was recorded by the structured logger.

**Pass**: skeleton loading, normalized `ApiError` with i18n message, guard redirect, log
entry present.

### 5. Developer experience + CI (US5)

1. Introduce a lint error and a formatting deviation, then attempt a commit → **blocked**
   by pre-commit hooks.
2. Attempt a non-conventional commit message → **rejected** by commitlint.
3. Push a branch / open a PR → CI runs **build, lint, typecheck, test**; a failure blocks
   merge (SC-009).

```bash
pnpm lint
pnpm typecheck
pnpm build
```

**Pass**: local gates block bad commits; CI blocks failing PRs; a fresh clone reaches a
running app in <15 minutes following only these steps (SC-008).

## Definition-of-Done gate (per constitution)

Before Milestone 1 is considered complete, confirm every delivered surface is: responsive,
RTL, dark-mode ready, accessible, with loading (skeleton) / empty (instructive) / error
(friendly) states, token-only styling, reusable components only, and reviewed against
`COACHAK_DESIGN_SYSTEM.md`.
