# Phase 0 Research: Dashboard & User Home

All Technical Context items were resolvable from the existing codebase and constitution; there are no open `NEEDS CLARIFICATION` markers. This document records the decisions, rationale, and rejected alternatives.

## R1. Fast vs. slow data separation

**Decision**: Serve all non-AI widgets from a single fast `GET /dashboard/summary` endpoint that reads the database only. Keep AI-generated content (today's plan, recommendation) on the existing `GET /ai/daily-plan` and `POST /ai/recommendations` endpoints, fetched by separate frontend queries.

**Rationale**:
- The constitution mandates < 2s initial load (Principle VI). AI generation (model round trip) can be slow/variable; bundling it into the summary would blow the budget and couple availability.
- Spec SC-007 requires the Dashboard to render all non-AI widgets even when the AI layer is down. Independent queries give each widget its own loading/error state (FR-005, FR-021) and satisfy SC-004.

**Alternatives considered**:
- *Single mega-endpoint including AI*: rejected — one slow/failed model call would degrade or blank the whole Dashboard.
- *Per-widget endpoints for every metric*: rejected — too many round trips hurts the < 2s budget; a single aggregate query for DB metrics is faster and simpler.

## R2. Reuse of AI Context Engine source functions

**Decision**: The dashboard aggregation service reuses the existing read patterns in `api/src/ai/context/sources/*` (nutrition, recovery, habits, workout, streak) rather than writing new Prisma access from scratch, extending them with "today" and "this-week" scoping.

**Rationale**: These functions already encode the correct field mappings and "known/unknown" empty semantics (e.g., `getRecovery`, `getStreakDays`, `getNutritionHistory`). Reuse avoids divergence and duplicated logic (Constitution Principle IV).

**Notes on gaps found**:
- `getStreakDays` already computes consecutive active days from workouts — directly reusable for the Streak widget (FR-014).
- `getRecovery` returns `latestScore` + `trend` — directly reusable (FR-012).
- Nutrition/workout sources return the recent 10 rows (not "today totals"). The dashboard service adds date-scoped aggregation (sum today's calories/protein; count today's/this-week's workouts) — small additions, same tables.

**Alternatives considered**: Calling the full `ContextEngineService.assembleContext` — rejected for the summary path because it assembles more than needed and is used to feed prompts; the dashboard only needs a subset and must stay fast.

## R3. Target derivation (calories, protein, hydration, weekly days)

**Decision**: Derive targets in a pure `targets.util.ts`:
- **Calories**: Mifflin–St Jeor BMR from `age`, `gender`, `heightCm`, `weightKg`, scaled by `activityLevel`, then adjusted by `goal` (deficit for fat loss, surplus for muscle gain, maintenance otherwise).
- **Protein**: ~1.6–2.2 g/kg bodyweight based on goal; default 1.8 g/kg.
- **Hydration**: from the user's `hydration` habit `targetValue` when present; otherwise a weight-based default (~35 ml/kg).
- **Weekly training days**: length of the user's `workoutDays` array (from onboarding); default 3 when empty.

**Rationale**: These are standard, well-known formulas; they give meaningful targets without a new data-entry feature and keep the widget self-contained. Pure function → trivially unit-testable (SC covered by `targets.spec.ts`).

**Defaults when profile data is missing**: When required inputs are absent, the widget shows an instructive empty state (FR-005) rather than a misleading target. Documented as an assumption in the spec.

**Alternatives considered**: Storing explicit targets in the DB — deferred; onboarding/profile does not yet capture explicit macro targets, and adding a target-editing UI is out of scope for this milestone.

## R4. "Today" and "this week" boundaries

**Decision**: Compute day/week boundaries against the user's locale/timezone on the server, defaulting to the app timezone (`Asia/Riyadh`, already configured in `web/src/lib/i18n/request.ts`) when a per-user timezone is unavailable. Week starts Saturday (regional convention) — confirmed as a config constant, not hardcoded per call site.

**Rationale**: Spec edge case requires "today"/"this week" to reflect the user's actual day (FR-008). Centralizing the boundary calc avoids off-by-one bugs across widgets.

**Alternatives considered**: UTC day boundaries — rejected; would misattribute late-night activity for the target market.

## R5. Notifications storage & API shape

**Decision**: Add a minimal `Notification` Prisma model (`id`, `userId`, `type`, `title`, `body`, `readAt`, `createdAt`) and a thin `notifications` module exposing:
- `GET /notifications` (list newest-first, paginated, includes `unreadCount`)
- `PATCH /notifications/:id/read` (mark one read)
- `POST /notifications/read-all` (mark all read)

**Rationale**: Satisfies User Story 5 / FR-023–FR-024 with the smallest viable surface. Read/unread via nullable `readAt` timestamp is the established pattern in this schema (cf. `consumedAt`, `revokedAt`).

**Alternatives considered**:
- *Reuse `AiConversation`/`AiRequestLog`*: rejected — different semantics, not user-facing notifications.
- *Full push/email pipeline*: explicitly out of scope; only the in-app center is in this milestone.

## R6. Frontend data-fetching & caching

**Decision**: Use TanStack Query hooks in `features/dashboard/api`, one per data source: `use-dashboard-summary`, `use-daily-plan`, `use-dashboard-recommendation`, `use-notifications`. Query keys: `['dashboard','summary']`, `['dashboard','daily-plan', date]`, `['dashboard','recommendation']`, `['notifications']`. Reuse the shared `apiClient` (envelope unwrap + refresh interceptor already implemented).

**Rationale**: Matches the existing `features/auth/api` pattern (`use-onboarding.ts`). Independent queries → independent widget states (FR-005). Invalidation on notification mutations updates the unread indicator (FR-024). Data freshness (FR-025/SC-009) handled by invalidating `['dashboard','summary']` on window refocus / after known data-changing actions.

**Alternatives considered**: Server Components fetching — rejected for now; the app already uses a client-side session store (in-memory access token) and TanStack Query throughout the authenticated shell, so client queries are consistent and simpler here.

## R7. Widget loading/empty/error contract

**Decision**: Introduce a shared `stat-widget.tsx` shell and reuse the existing `QueryBoundary` component to standardize skeleton/empty/error handling across every widget. Skeletons (not spinners) per Principle IV.

**Rationale**: Guarantees FR-005 and SC-004 uniformly and prevents layout shift (part of SC-001). Centralizing avoids each widget re-implementing states inconsistently.

## R8. AI Recommendation widget treatment

**Decision**: The recommendation widget is the only surface using the AI gradient (`#2563EB → #06B6D4`) and the `Sparkles` icon, consistent with the existing `aiCoach` nav entry. It renders `recommendation`, `reason`, and `suggestedAction` from the existing `RecommendationSchema`, with a route mapping from suggested action → owning feature.

**Rationale**: Constitution Principle I reserves the gradient for AI Coach surfaces. Reusing the existing recommendation contract avoids new AI plumbing.

## R9. Charts / progress visualization

**Decision**: Use the existing `Progress` primitive for linear progress (calories, protein, weekly goal) and a compact Recharts radial/sparkline only where a ring or trend genuinely adds clarity (recovery trend). Lazy-load Recharts to protect the load budget.

**Rationale**: Recharts is the approved chart library (constitution stack). Prefer the lighter `Progress` primitive for simple bars to minimize bundle and animation cost; reserve Recharts for genuine charts.

## Summary of resolved unknowns

| Item | Resolution |
|------|-----------|
| How to hit < 2s with AI content | Split fast DB summary from independent AI queries (R1) |
| Where metric aggregation lives | Backend `dashboard.service` reusing context-source patterns (R2) |
| How targets are computed | Pure `targets.util.ts` from profile/onboarding with defaults (R3) |
| Day/week boundaries | Server-side, app timezone default, week starts Saturday (R4) |
| Notifications persistence | New minimal `Notification` model + thin endpoints (R5) |
| Frontend fetching pattern | TanStack Query hooks mirroring `features/auth/api` (R6) |
| Uniform widget states | Shared `stat-widget` + `QueryBoundary` (R7) |
| AI gradient usage | Recommendation widget only (R8) |
| Chart library | `Progress` for bars, lazy Recharts for trends (R9) |
