# Implementation Plan: Foundation Platform (Milestone 1)

**Branch**: `001-foundation-platform` | **Date**: 2026-07-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-foundation-platform/spec.md`

## Summary

Build the Next.js 16 web foundation for Coachak: a running, branded, Arabic-first
bilingual application shell with light/dark theming, a design-system-compliant reusable
component library, a resilient data/error/loading/notification infrastructure, an
authentication + route-protection skeleton (no real auth yet), and the developer-experience
guardrails (lint, format, commit conventions, pre-commit hooks, CI) that gate every later
milestone. No business logic, AI, or feature work — only infrastructure that makes design
system fidelity, accessibility, RTL, and quality automatic for everything built on top.

Technical approach: App Router with a strict TypeScript baseline; TailwindCSS driven by
design tokens exposed as CSS variables (single source of truth in `globals.css` +
`tailwind.config.ts`); shadcn/ui as the unstyled-primitive base re-skinned to the Coachak
tokens; `next-intl` for i18n with locale-segment routing (`/[locale]/...`) and per-locale
`dir`; React Query for server state and a thin typed Axios client (base `/api/v1`, refresh
skeleton); Zustand for cross-cutting UI/session state; Framer Motion constrained to the
design-system motion rules; Vitest + Testing Library + Playwright for tests; GitHub Actions
for CI; Husky + lint-staged + commitlint for local gates.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS

**Primary Dependencies**: Next.js 16 (App Router, React 19), TailwindCSS 4, shadcn/ui
(Radix primitives), next-intl, TanStack React Query 5, Zustand 5, Axios, Framer Motion,
lucide-react, next-themes (or equivalent theme controller), Recharts (declared for later,
not used here), Zod (shared validation/env parsing)

**Storage**: Client-side only this milestone — `localStorage` for theme/language
preferences; React Query cache for server state; no database work (PostgreSQL/Redis belong
to backend milestones). Backend contract target base URL: `/api/v1`.

**Testing**: Vitest + React Testing Library (unit/component), jest-axe (a11y assertions),
Playwright (shell/RTL/theme E2E smoke). Tests are part of the DX/quality-gate story.

**Target Platform**: Modern evergreen browsers (desktop + mobile web); responsive from
360px to 1536px+; PWA-readiness deferred to Milestone 11.

**Project Type**: Web application (frontend only in this milestone; NestJS backend is a
separate track consuming the same API contract).

**Performance Goals**: Interactive shell < 2s on broadband; 60 FPS animation; theme/lang
switch ≤ 350ms; automated accessibility score ≥ 95; initial route JS budget kept lean via
App Router server components + code splitting.

**Constraints**: Arabic-first (default locale `ar`, `dir="rtl"`), full RTL mirroring, WCAG
AA contrast, 44×44px targets, design-token-only styling (zero hardcoded colors/spacing),
reduced-motion honored, no business/AI logic, no hardcoded user-facing strings.

**Scale/Scope**: ~13 base components with full state matrices, 1 app shell (header +
sidebar/collapse + mobile nav + footer), 2 locales, 2 themes, ~9 placeholder navigation
destinations, shared infra modules (api client, query provider, error boundary, toast,
logger, route guard), and CI/hooks. Foundation sized to scale to millions of users without
architectural change.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: Tokens are the single styling source (CSS variables +
  Tailwind theme mapping); shadcn primitives re-skinned to tokens; Lucide-only icons at
  20/24/16px; motion limited to fade/slide/scale/progress within 150–350ms ease-out; AI
  gradient defined as a token but applied nowhere in this milestone. **PASS**
- [x] **Arabic-First i18n**: `next-intl` with `ar` as default locale, per-locale `dir`,
  RTL mirroring via logical CSS properties, zero hardcoded strings (lint rule + review).
  **PASS**
- [x] **AI-Platform Mediation**: No AI in this milestone. The API client leaves `/ai/*`
  untouched; no prompts or model calls exist. **PASS (N/A, not violated)**
- [x] **Component-Driven**: Reusable primitives only, each with full state matrix; business
  logic kept out of components (lives in hooks/services); every surface specifies
  loading/empty/error. **PASS**
- [x] **Accessibility**: Radix primitives + jest-axe gate + manual keyboard/SR checks; WCAG
  AA contrast tokens; 44×44 targets; ≤3-interaction navigation; one primary action per
  screen enforced in review. **PASS**
- [x] **Performance Budgets**: < 2s interactive, 60 FPS, ≤350ms switches; server components
  + code splitting + lazy loading; no heavy data yet. Memory-retrieval budget N/A. **PASS**
- [x] **Quality Gates**: Spec precedes plan (this doc); strict TS + ESLint + Prettier +
  commitlint + Husky locally; CI runs build/lint/typecheck/test and blocks merge; approved
  stack used. **PASS**

**Result**: All gates pass. No deviations → Complexity Tracking table intentionally empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-foundation-platform/
├── plan.md              # This file (/speckit.plan output)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (decisions & rationale)
├── data-model.md        # Phase 1 output (client entities & state)
├── quickstart.md        # Phase 1 output (validation guide)
├── contracts/           # Phase 1 output (client-facing contracts)
│   ├── api-client.md         # HTTP client + error envelope contract (/api/v1)
│   ├── design-tokens.md      # Canonical token contract from the design system
│   └── component-library.md  # Component API + required state matrix
└── checklists/
    └── requirements.md  # Spec quality checklist (from /speckit.specify)
```

### Source Code (repository root)

The web app lives in `web/` to keep the frontend cleanly separated from the future NestJS
`api/` track in the same repository.

```text
web/
├── src/
│   ├── app/
│   │   └── [locale]/                 # locale-segmented routing (ar default, en)
│   │       ├── layout.tsx            # html lang/dir, providers, fonts
│   │       ├── (app)/                # protected shell group (route-guard skeleton)
│   │       │   ├── layout.tsx        # AppShell: header + sidebar + mobile nav + footer
│   │       │   └── dashboard/page.tsx# placeholder destination
│   │       ├── (public)/             # public group (e.g., landing/auth placeholders)
│   │       ├── _showcase/            # component catalog (dev-only) for state matrix QA
│   │       ├── error.tsx             # route error boundary (friendly)
│   │       ├── loading.tsx           # route skeleton
│   │       └── not-found.tsx
│   ├── components/
│   │   ├── ui/                       # base primitives (button, card, input, dialog, ...)
│   │   └── layout/                   # header, sidebar, mobile-nav, footer, switchers
│   ├── lib/
│   │   ├── api/                      # axios client, interceptors, error envelope, refresh skeleton
│   │   ├── query/                    # React Query client + provider
│   │   ├── i18n/                     # next-intl config, routing, request helpers
│   │   ├── logger/                   # structured logger
│   │   ├── auth/                     # route-guard skeleton, session-placeholder store
│   │   └── utils/                    # cn(), formatting, guards
│   ├── stores/                       # zustand stores (theme, locale, ui, session-placeholder)
│   ├── hooks/                        # reusable hooks (useToast, useMediaQuery, ...)
│   ├── styles/
│   │   └── globals.css               # CSS variables (light/dark tokens), base layer
│   ├── config/
│   │   ├── env.ts                    # Zod-validated env access
│   │   └── navigation.ts             # placeholder nav destinations
│   └── messages/
│       ├── ar.json                   # Arabic strings (source of truth)
│       └── en.json                   # English strings
├── tests/
│   ├── unit/                         # component/hook unit tests (Vitest + RTL)
│   ├── a11y/                         # jest-axe accessibility assertions
│   └── e2e/                          # Playwright shell/RTL/theme smoke
├── public/                           # fonts, static assets
├── .env.example
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── eslint.config.mjs
├── .prettierrc
├── commitlint.config.cjs
├── components.json                   # shadcn/ui config
└── package.json

.husky/                               # pre-commit / commit-msg hooks (repo root)
.github/
└── workflows/
    └── ci.yml                        # build + lint + typecheck + test
```

**Structure Decision**: Web application, single frontend package under `web/`. This is
Option 2 (web app) from the template, but only the frontend half is built now; the backend
`api/` (NestJS) is a parallel track that consumes the `/api/v1` contract documented in
`contracts/api-client.md`. Locale-segmented App Router routing (`/[locale]/...`) satisfies
the Arabic-first + RTL requirement structurally, and the `(app)`/`(public)` route groups
give the route-protection skeleton a clean seam without implementing real auth.

## Complexity Tracking

> No constitutional deviations. All gates pass with the approved stack and standard
> patterns; no additional projects, abstractions, or exceptions are required.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| (none)    | —          | —                                    |
