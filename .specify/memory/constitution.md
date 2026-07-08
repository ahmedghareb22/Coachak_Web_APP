<!--
Sync Impact Report
==================
Version change: [TEMPLATE] → 1.0.0 (initial ratification)
Modified principles: n/a (initial adoption)
Added sections:
  - Core Principles (7 principles)
  - Technology & Platform Constraints
  - Development Workflow & Quality Gates
  - Governance
Removed sections: n/a
Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check gates populated)
  - ✅ .specify/templates/spec-template.md (verified — generic structure aligns, no change needed)
  - ✅ .specify/templates/tasks-template.md (verified — user-story organization aligns, no change needed)
Follow-up TODOs:
  - API_SPEC.md, DATABASE_SCHEMA.md, AI_FORM_ANALYSIS_SPEC.md are referenced by the
    execution plan but do not exist yet; author them before Milestones 2, 3, and 6.
-->

# Coachak Constitution

Coachak (Coachak Plus) is an AI-powered fitness platform whose vision is to become the
leading Arabic fitness ecosystem: the first AI-native fitness product for Arabic speakers
providing professional coaching, nutrition guidance, exercise analysis, and long-term
fitness intelligence.

This constitution governs every specification, plan, task list, and implementation
produced for Coachak. Its source-of-truth companions are:

- `COACHAK_DESIGN_SYSTEM.md` — the visual and UX law of the product (MUST be consulted
  for every UI-related step)
- `COACHAK_WEB_EXECUTION_PLAN.md` — the milestone roadmap
- `DESIGN_SYSTEM_SUMMARY.md` — quick-reference digest of the design system

## Core Principles

### I. Design System Fidelity (NON-NEGOTIABLE)

Every screen, component, and visual decision MUST comply with `COACHAK_DESIGN_SYSTEM.md`.

- Only approved design tokens may be used: the color system (Primary Blue `#2563EB`,
  Secondary Cyan `#06B6D4` for AI elements only, Accent Sky `#0EA5E9`, semantic
  Success/Warning/Danger/Info), the 4px-based spacing scale, the typography scale
  (Inter / IBM Plex Sans Arabic / Space Grotesk for numerics), border radii
  (8/12/16/24/999px), and the three shadow levels. Inventing custom spacing, colors,
  radii, or shadows is FORBIDDEN.
- The AI gradient (`#2563EB` → `#06B6D4`) is reserved exclusively for AI Coach surfaces.
- Icons MUST come from Lucide (outline only, 20px default / 24px navigation / 16px inline).
  Mixing icon libraries is FORBIDDEN.
- Motion MUST be limited to fade, slide, subtle scale, progress, and number count within
  150–350ms using ease-out. Bounce, flash, spin, and decorative animation are FORBIDDEN.
- Dark mode is designed separately (never color inversion) using the dark palette.
- Every UI change MUST pass the Design Review Checklist (§29) and Definition of Done
  (§30) of the design system before merge.

Rationale: the brand promise is "a professional personal trainer that understands me" —
minimal, calm, premium, human, never AI-looking. Consistency is more important than
creativity.

### II. Arabic-First Internationalization (NON-NEGOTIABLE)

Coachak targets Arabic speakers first. Every feature MUST ship with full Arabic and
English support and correct RTL behavior from day one.

- All user-facing strings MUST go through the i18n layer; hardcoded copy is FORBIDDEN.
- Layouts MUST mirror correctly in RTL; direction-implying icons MUST flip automatically.
- Arabic typography uses IBM Plex Sans Arabic (fallback Cairo); Latin uses Inter.
- RTL testing is a mandatory merge gate for every UI change.

Rationale: "Arabic First" is a core design keyword and the primary market differentiator;
retrofitting RTL later is costly and error-prone.

### III. AI-Platform Mediation

No AI model may communicate directly with the user or the frontend. Every intelligent
feature MUST flow through the AI Intelligence Layer:

Context Engine → Memory Engine → Prompt Builder → Model Router → Model (Gemini/Ollama)
→ Structured JSON output → Frontend.

- Prompts MUST NOT be hardcoded in the frontend; the Prompt Builder owns all prompts.
- Every AI request MUST include user context (profile, history, goals, recovery,
  preferences) assembled by the Context Engine.
- Model responses MUST be structured (JSON schema validated) before reaching the UI.
- Swapping models MUST require configuration changes only (Model Router abstraction).
- AI output presented to users MUST be personalized (reference the user's history and
  goals) and use a friendly, motivating, professional tone — never generic, never
  sarcastic, never "ChatGPT-like".

Rationale: personalization, model portability, cost control, and safety all depend on a
single mediated pipeline rather than scattered direct model calls.

### IV. Component-Driven, Feature-First Architecture

- UI is built exclusively from reusable components; duplicating UI is FORBIDDEN.
- Every component MUST define its default, hover, focus, disabled, loading, and (where
  applicable) error states.
- Business logic MUST NOT live inside UI components; it belongs in services, hooks, and
  the API layer.
- Code is organized feature-first; shared primitives live in the component system.
- Every screen MUST implement loading (skeleton, not spinner), empty (instructive, with
  a next action), and error (friendly, actionable, never blaming the user) states.

Rationale: reuse and separation of concerns are what let a small team scale one design
language across web, mobile, and future platforms.

### V. Accessibility & Inclusive UX (NON-NEGOTIABLE)

- WCAG AA contrast (minimum 4.5:1); color alone MUST NOT convey information.
- Full keyboard navigation, visible focus states, ARIA labels, and screen-reader support
  are required on every interactive element.
- Minimum touch target: 44×44px.
- Users MUST reach any major feature within 3 taps/clicks; maximum navigation depth is
  3 levels; no dead ends — every page provides a way back.
- One primary action per screen; progressive disclosure over information overload.

Rationale: accessibility is part of the core value "Accessibility" and a merge gate, not
an enhancement.

### VI. Performance Budgets

- Initial page load: under 2 seconds.
- Animations: 60 FPS; camera/vision pipeline: 30 FPS minimum.
- Charts and images MUST lazy load; long lists MUST be virtualized or paginated.
- Memory Engine retrieval: under 100ms.
- Performance budgets are acceptance criteria, verified before release.

Rationale: a coach that lags is a coach users abandon; performance is a UX feature.

### VII. Spec-Driven Quality Gates

Every epic follows the lifecycle: Planning → Spec → Review → Implementation → Testing →
QA → Merge → Release. Skipping the Spec stage is FORBIDDEN.

- Specs are generated via Spec-Kit and MUST comply with this constitution and the
  design system.
- TypeScript strict mode with zero type errors and zero lint errors is a merge gate.
- New logic ships with unit tests; user-facing flows get integration/E2E coverage.
- CI MUST pass (build, lint, tests) before merge; pre-commit hooks enforce formatting.
- A UI screen is NOT done until it is responsive, accessible, dark-mode ready, RTL
  ready, has loading/empty/error states, uses design tokens and reusable components
  only, and has been reviewed against the design system.

Rationale: the roadmap spans 11 milestones and years of evolution; disciplined gates are
what keep velocity sustainable.

## Technology & Platform Constraints

The approved stack (deviations require a documented Complexity Tracking justification):

- **Frontend**: Next.js 16 (App Router), TypeScript (strict), TailwindCSS with design
  tokens as CSS variables, shadcn/ui as the component base, React Query (server state),
  Zustand (client state), Framer Motion (within motion rules), Recharts (charts),
  Lucide (icons).
- **Backend**: NestJS API gateway; Zod (or class-validator) validation at boundaries.
- **Data**: PostgreSQL (+ pgvector for the Memory Engine), Redis (caching/sessions),
  Supabase Storage (media).
- **AI**: Gemini as the current model behind the Model Router (Ollama/others pluggable);
  MediaPipe for on-device pose detection in the browser.
- **Auth**: JWT with refresh-token rotation, Google social login, RBAC (User / Admin).
- **Observability**: PostHog analytics, structured logging, crash reporting.

Responsive breakpoints, grid, and container rules follow the design system: Mobile
0–767, Tablet 768–1023, Laptop 1024–1279, Desktop 1280–1535, Wide 1536+; 12/8/4 column
grids; 1440px max width, 1280px content width, 720px reading width.

## Development Workflow & Quality Gates

- **Milestone order** follows `COACHAK_WEB_EXECUTION_PLAN.md`; foundation and platform
  layers precede feature milestones. Cross-milestone dependencies MUST be declared in
  each spec.
- **Required reading before any implementation**: `COACHAK_DESIGN_SYSTEM.md`, plus
  `API_SPEC.md`, `DATABASE_SCHEMA.md`, `AI_FORM_ANALYSIS_SPEC.md` once authored.
- **Every PR MUST verify**: constitution compliance, design-system checklist, RTL +
  dark-mode + responsive testing, accessibility checks, passing CI.
- **Definition of Done (any feature)**: responsive, RTL, dark mode, accessible,
  loading/empty/error states, skeletons, unit tests, lint clean, CI green.
- **Copy tone**: never blame the user in errors; celebrate progress in success messages;
  empty states teach the next action.

## Governance

- This constitution supersedes all other development practices. Where it conflicts with
  any other document except `COACHAK_DESIGN_SYSTEM.md` (for visual/UX matters), the
  constitution wins; visual/UX specifics defer to the design system.
- **Amendments**: proposed via PR modifying this file, including a Sync Impact Report,
  version bump, and updates to dependent templates (`plan-template.md`,
  `spec-template.md`, `tasks-template.md`) in the same change.
- **Versioning**: semantic — MAJOR for principle removals/redefinitions, MINOR for new
  or materially expanded principles/sections, PATCH for clarifications.
- **Compliance review**: every spec, plan, and PR review MUST include a Constitution
  Check; violations require an entry in the plan's Complexity Tracking table with a
  justification, or the design MUST be simplified.

**Version**: 1.0.0 | **Ratified**: 2026-07-03 | **Last Amended**: 2026-07-03
