# Implementation Plan: Dashboard & User Home

**Branch**: `004-dashboard-user-home` | **Date**: 2026-07-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-dashboard-user-home/spec.md`

## Summary

Build the authenticated user's daily home screen that answers "What should I do today?", "How am I progressing?", and "What does Coach recommend?". The Dashboard aggregates data the platform already produces (workouts, nutrition logs, recovery scores, habits, streaks) and content the AI Intelligence Layer already generates (daily plan, recommendations), and renders it as a responsive grid of independent, reusable widgets, each owning its own loading/empty/error state.

Technical approach: expose a new fast **Dashboard Summary** endpoint on the NestJS API that aggregates database-derived metrics (calories, protein, workouts, recovery, weekly goal, streak, greeting context) in a single round trip, and keep the slower AI-generated pieces (today's plan, recommendation) on their existing AI endpoints so they load independently and never block the fast widgets. Add a lightweight **Notifications** model + endpoints for the Notifications Center. On the web, add a `dashboard` feature module with TanStack Query hooks and a widget library composed onto the existing `(app)/dashboard` route, reusing the design-system component primitives.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS (both `api/` and `web/`)

**Primary Dependencies**:
- Web: Next.js 16 (App Router), React 19, TanStack Query, Zustand, next-intl, TailwindCSS + design tokens, shadcn/ui primitives, Recharts (progress visuals), Lucide icons, Framer Motion (within motion rules)
- API: NestJS 11, Prisma (PostgreSQL), Zod, class-validator, Pino

**Storage**: PostgreSQL via Prisma. Reuses existing `User`, `Workout`, `NutritionLog`, `RecoveryScore`, `Habit` tables. Adds one new table: `Notification`.

**Testing**: API — Jest (unit) + Supertest (integration). Web — Vitest + React Testing Library + jest-axe (a11y). Contract validated via quickstart scenarios.

**Target Platform**: Responsive web (mobile 0–767 → wide 1536+), Arabic-first RTL + English LTR, light + dark mode.

**Project Type**: Web application (separate `api/` backend + `web/` frontend), matching the existing monorepo layout.

**Performance Goals**: Dashboard interactive < 2s (constitution). Summary endpoint p95 < 300ms (DB aggregates only). AI plan/recommendation load independently and never block the fast widgets. Animations 60 FPS; number/progress animations respect reduced-motion.

**Constraints**: No direct model calls or hardcoded prompts on the frontend — AI content flows only through the existing AI Intelligence Layer. No hardcoded user-facing strings. AI gradient reserved for the recommendation widget only. Only the signed-in user's data is ever returned.

**Scale/Scope**: One new route (existing `/dashboard`), ~6–8 reusable widgets, 1 new backend module (dashboard) + 1 new backend module (notifications), 1 new DB table, ~4 web query hooks. Single-user data volumes (per-request aggregation over that user's recent rows).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: All widgets use existing design-system primitives (`Card`, `Progress`, `Skeleton`, `Button`, `Badge`) and approved tokens only. The AI gradient (`#2563EB → #06B6D4`) is used exclusively on the AI Recommendation widget; no other widget may use it. Icons are Lucide only. Motion limited to fade/slide/number-count within 150–350ms.
- [x] **Arabic-First i18n**: All copy added under new `dashboard` message namespaces in `ar.json` + `en.json`. Layout uses logical properties so RTL mirrors automatically. Numerals/units formatted via next-intl. No hardcoded strings.
- [x] **AI-Platform Mediation**: Today's plan and the recommendation are consumed from the existing AI endpoints (`/ai/daily-plan`, `/ai/recommendations`) which flow through Context Engine → Prompt Builder → Model Router → validated JSON. The Dashboard Summary endpoint performs **no** model calls; it only reads the database. No prompts on the frontend.
- [x] **Component-Driven**: Each widget is a reusable component with default/loading/empty/error states. Data fetching lives in TanStack Query hooks and the backend aggregation service, not in UI components.
- [x] **Accessibility**: WCAG AA contrast; progress conveyed via label+number+icon (not color alone); full keyboard operability with visible focus; 44×44 targets on Quick Actions; ARIA labels on progress/notification controls; verified with jest-axe in AR + EN.
- [x] **Performance Budgets**: Fast DB-only summary endpoint keeps the page interactive < 2s; AI content is split into independent queries so it never blocks; charts/visuals are lightweight and lazy where heavy; reduced-motion honored.
- [x] **Quality Gates**: Spec exists and validated. TypeScript strict, lint clean, unit + integration + a11y tests planned. Approved stack only — no deviations.

**Result**: PASS (initial). No violations → Complexity Tracking not required.

**Post-Design Re-check**: PASS. The design adds only one new table (`Notification`) and two thin modules that reuse existing services and primitives; no new architectural patterns, no stack deviations, no constitution conflicts introduced.

## Project Structure

### Documentation (this feature)

```text
specs/004-dashboard-user-home/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── dashboard-summary.md
│   └── notifications.md
├── checklists/
│   └── requirements.md  # From /speckit.specify
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
api/
├── prisma/
│   └── schema.prisma                      # + Notification model, User.notifications relation
├── src/
│   ├── dashboard/                         # NEW module (aggregation only, no model calls)
│   │   ├── dashboard.module.ts
│   │   ├── dashboard.controller.ts        # GET /dashboard/summary
│   │   ├── dashboard.service.ts           # aggregates DB sources into a summary
│   │   ├── targets.util.ts                # derive calorie/protein/hydration/weekly targets
│   │   └── schemas/
│   │       └── dashboard-summary.schema.ts
│   ├── notifications/                     # NEW module
│   │   ├── notifications.module.ts
│   │   ├── notifications.controller.ts    # GET /notifications, PATCH read, POST read-all
│   │   ├── notifications.service.ts
│   │   └── dto/notification.dto.ts
│   ├── ai/                                # REUSED (daily-plan, recommendations)
│   └── app.module.ts                      # register DashboardModule + NotificationsModule
└── test/
    ├── unit/
    │   ├── dashboard-summary.spec.ts
    │   ├── targets.spec.ts
    │   └── notifications.spec.ts
    └── integration/
        ├── dashboard.integration.spec.ts
        └── notifications.integration.spec.ts

web/
├── src/
│   ├── app/[locale]/(app)/dashboard/
│   │   └── page.tsx                       # REPLACED: composes widgets
│   ├── features/dashboard/               # NEW feature module
│   │   ├── api/
│   │   │   ├── use-dashboard-summary.ts
│   │   │   ├── use-daily-plan.ts
│   │   │   ├── use-dashboard-recommendation.ts
│   │   │   ├── use-notifications.ts
│   │   │   └── types.ts
│   │   └── components/
│   │       ├── greeting-header.tsx
│   │       ├── todays-plan-widget.tsx
│   │       ├── calories-widget.tsx
│   │       ├── protein-widget.tsx
│   │       ├── workout-progress-widget.tsx
│   │       ├── recovery-widget.tsx
│   │       ├── weekly-goal-widget.tsx
│   │       ├── streak-widget.tsx
│   │       ├── quick-actions.tsx
│   │       ├── ai-recommendation-widget.tsx   # AI gradient (AI-only)
│   │       ├── notifications-center.tsx
│   │       └── stat-widget.tsx                 # shared metric-widget shell
│   ├── components/ui/                     # REUSED (card, progress, skeleton, button, badge, drawer)
│   └── messages/{ar,en}.json              # + dashboard namespace
└── tests/
    ├── unit/
    │   └── dashboard-*.test.ts(x)
    └── a11y/
        └── dashboard.test.tsx
```

**Structure Decision**: Web-application layout (Option 2), matching the existing `api/` + `web/` split. Backend follows the established feature-module pattern (`auth/`, `users/`, `ai/`); frontend follows the established `features/<name>/{api,components}` pattern (mirroring `features/auth`). Existing design-system primitives and the AI Intelligence Layer are reused rather than duplicated.

## Key Design Decisions (summary — details in research.md)

1. **Split fast vs. slow data**: One fast DB-only `GET /dashboard/summary` for all non-AI widgets; keep AI plan/recommendation on their own queries so latency is isolated. This is what makes SC-002 (< 2s) and SC-007 (AI-outage resilience) achievable.
2. **Reuse existing aggregation logic**: The AI Context Engine already has source functions for nutrition, recovery, habits, workouts, and streak. The dashboard service reuses/extends these read patterns rather than reinventing them, adding only "today" and "this week" scoping and target derivation.
3. **Targets derivation**: Calorie/protein/hydration/weekly-day targets are derived from the user's profile + onboarding (goal, weight, activity, workout days) via a pure `targets.util.ts`, with sensible defaults when data is missing (documented in research.md).
4. **Notifications**: Add a minimal `Notification` table and thin CRUD-read endpoints (list, unread count, mark read/all). This satisfies the P3 story without pulling in push/email infrastructure (out of scope).
5. **Widget contract**: A shared `stat-widget.tsx` shell standardizes the loading/empty/error contract so every metric widget behaves identically (FR-005, SC-004).

## Complexity Tracking

> No constitution violations — this section is intentionally empty.
