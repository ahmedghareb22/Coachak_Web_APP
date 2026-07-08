# Feature Specification: Dashboard & User Home

**Feature Branch**: `004-dashboard-user-home`

**Created**: 2026-07-05

**Status**: Draft

**Input**: User description: "Read COACHAK_WEB_EXECUTION_PLAN.md and create a specification for Milestone 4: Dashboard & User Home"

## Overview

The Dashboard is the authenticated user's daily home — the first screen they see after signing in and completing onboarding. It exists to answer three questions at a glance:

1. **What should I do today?** (today's plan and quick actions)
2. **How am I progressing?** (calories, protein, workouts, recovery, weekly goal, streak)
3. **What does Coach recommend?** (a personalized AI recommendation)

The Dashboard aggregates data the platform already produces (workouts, nutrition, recovery, habits, streaks) and the AI Intelligence Layer already generates (daily plan, recommendations), and presents it through a reusable, responsive widget system. It is a read/summarize surface: it surfaces information and routes the user to the feature that owns each action; it does not itself create workouts, log meals, or run the AI pipeline directly.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See today's plan and progress at a glance (Priority: P1)

A signed-in, onboarded user opens the app and lands on the Dashboard. Within seconds they see a personalized greeting, today's plan summary (workout focus, meals, hydration, recovery notes, tasks), and their key progress for the day (calories consumed vs. target, protein progress, workouts completed, recovery score). Widgets that are still loading show skeletons; widgets with no data yet show an instructive empty state that points to the action that will populate them.

**Why this priority**: This is the core value of the Dashboard and the reason it is the user's home. Without it, the milestone delivers nothing. It is a complete, demonstrable MVP on its own: a user can open the app and immediately understand their day and their progress.

**Independent Test**: Sign in as a seeded onboarded user and open the Dashboard. Verify the greeting, today's-plan summary, and the progress widgets render with the seeded user's real data, that each widget shows a skeleton while loading and an instructive empty state when its data source is empty, and that the layout is correct in both Arabic (RTL) and English (LTR).

**Acceptance Scenarios**:

1. **Given** an onboarded user with logged workouts, meals, and a recovery score, **When** they open the Dashboard, **Then** they see a personalized greeting, a today's-plan summary, and progress widgets populated with their own data.
2. **Given** a brand-new onboarded user with no logged data, **When** they open the Dashboard, **Then** each progress widget shows an instructive empty state with a clear next action rather than blank space or an error.
3. **Given** the Dashboard is still fetching data, **When** the page first renders, **Then** each widget shows a skeleton loading state (not a spinner) and no layout shift occurs when data arrives.
4. **Given** a data source fails to load, **When** the Dashboard renders, **Then** the affected widget shows a friendly, actionable error with a retry option while the rest of the Dashboard remains usable.
5. **Given** an Arabic-preference user, **When** they open the Dashboard, **Then** all copy is Arabic, the layout mirrors correctly in RTL, and numerals/units are formatted appropriately.

---

### User Story 2 - Act quickly from the home screen (Priority: P1)

From the Dashboard the user can immediately start the most common daily actions — start a workout, log a meal, log water, view their plan — through a set of Quick Actions, without hunting through navigation. Each action routes to the feature that owns it.

**Why this priority**: The Dashboard's job is not only to inform but to launch the day. Quick Actions are what make it a "home" rather than a report, and they satisfy the constitution's "any major feature within 3 clicks" rule. They are testable and valuable independently of the progress widgets.

**Independent Test**: From the Dashboard, activate each Quick Action and confirm it navigates to the correct destination (or opens the correct entry flow), is reachable by keyboard, and meets the minimum touch-target size.

**Acceptance Scenarios**:

1. **Given** a user on the Dashboard, **When** they select "Start Workout", **Then** they are taken to the workout start destination.
2. **Given** a user on the Dashboard, **When** they select "Log Meal" or "Log Water", **Then** they are taken to the corresponding logging entry point.
3. **Given** a keyboard-only user, **When** they tab through the Dashboard, **Then** every Quick Action is focusable with a visible focus state and activatable via keyboard.
4. **Given** a feature that is not yet available in the current milestone, **When** the user selects its Quick Action, **Then** they see a clear "coming soon" state instead of a dead end or error.

---

### User Story 3 - Get a personalized recommendation from Coach (Priority: P2)

The Dashboard shows a single, personalized recommendation from the AI Coach (e.g., a workout, nutrition, recovery, hydration, or sleep suggestion) with a short reason and a suggested action. The recommendation references the user's own context and is presented in the AI Coach visual treatment. The user can act on the suggested action or dismiss/refresh the recommendation.

**Why this priority**: This is the "What does Coach recommend?" pillar and the platform's key differentiator, but the Dashboard is still valuable without it (Stories 1 and 2 stand alone), so it is P2. It depends on the existing AI Intelligence Layer.

**Independent Test**: Open the Dashboard as a user with sufficient context and confirm a single personalized recommendation renders with a reason and a suggested action, uses the AI Coach treatment, shows a loading state while generating, and degrades gracefully (friendly fallback, no crash) when the AI layer is unavailable or the user lacks enough context.

**Acceptance Scenarios**:

1. **Given** a user with enough context, **When** the Dashboard loads, **Then** a single AI recommendation appears with a recommendation, a reason, and a suggested action, styled with the AI Coach treatment.
2. **Given** the user selects the suggested action, **When** they confirm, **Then** they are routed to the feature that fulfills it.
3. **Given** the AI layer is temporarily unavailable, **When** the Dashboard loads, **Then** the recommendation widget shows a friendly fallback message and the rest of the Dashboard remains fully functional.
4. **Given** a cold-start user without enough history, **When** the Dashboard loads, **Then** the recommendation widget shows an encouraging onboarding-style prompt rather than an empty or broken widget.

---

### User Story 4 - Track motivation: weekly goal and streak (Priority: P2)

The Dashboard shows the user's current streak (consecutive active days) and progress toward their weekly goal (e.g., planned training days completed this week), so the user feels momentum and knows how much is left this week.

**Why this priority**: Motivation and retention features add meaningful value but are secondary to knowing today's plan and progress. They are independently testable against existing streak/habit data.

**Independent Test**: Open the Dashboard as a user with a known streak and partial weekly completion and confirm the streak count and weekly-goal progress render correctly, including the zero/first-day state.

**Acceptance Scenarios**:

1. **Given** a user with a multi-day active streak, **When** they open the Dashboard, **Then** the streak widget shows the correct number of consecutive days.
2. **Given** a user who has completed some but not all of their planned training days this week, **When** they open the Dashboard, **Then** the weekly-goal widget shows progress (completed vs. target) accurately.
3. **Given** a user with no streak yet, **When** they open the Dashboard, **Then** the streak widget shows an encouraging starting state rather than "0" with no context.

---

### User Story 5 - Stay informed via the Notifications Center (Priority: P3)

The Dashboard provides access to a Notifications Center where the user can see recent, relevant notifications (e.g., plan updates, reminders, achievements). Unread notifications are indicated, and the user can open the center, read items, and mark them as read.

**Why this priority**: Notifications enhance engagement but are not required for the Dashboard to deliver its core value. They are the lowest priority in this milestone and can be delivered last.

**Independent Test**: With a set of seeded notifications (some unread), confirm the Dashboard shows an unread indicator, the center lists notifications newest-first, opening an item or the center marks items read, and an empty center shows an instructive empty state.

**Acceptance Scenarios**:

1. **Given** the user has unread notifications, **When** they view the Dashboard, **Then** an unread indicator is visible on the notifications entry point.
2. **Given** the user opens the Notifications Center, **When** it renders, **Then** notifications are listed newest-first with clear read/unread distinction.
3. **Given** the user reads or marks notifications as read, **When** they return to the Dashboard, **Then** the unread indicator updates accordingly.
4. **Given** the user has no notifications, **When** they open the center, **Then** they see an instructive empty state rather than a blank panel.

---

### Edge Cases

- **Not onboarded**: A signed-in user who has not completed onboarding is routed to onboarding rather than shown an incomplete Dashboard.
- **Unauthenticated / expired session**: An unauthenticated visitor to the Dashboard is redirected to sign in (route protection from Milestone 3), and a session that expires while viewing the Dashboard is refreshed transparently or the user is guided to sign in again without data loss.
- **Partial data**: Some widgets have data while others do not; each widget resolves its own loading/empty/error state independently so one empty or failing source never blanks or breaks the whole Dashboard.
- **Slow or failing AI layer**: The AI recommendation is slow or unavailable; it shows its own loading and fallback states without blocking the non-AI widgets.
- **Timezone/day boundaries**: "Today" and "this week" are computed against the user's locale/timezone so the daily and weekly widgets reflect the user's actual day.
- **Stale data after an action**: After the user completes an action elsewhere (e.g., logs a meal) and returns, the relevant widgets reflect the update rather than showing stale values.
- **Very large numbers / long text**: Numeric widgets and AI text handle large values and long strings without breaking layout in either language.
- **Reduced motion**: Users who prefer reduced motion see number/progress animations disabled or minimized.

## Requirements *(mandatory)*

### Functional Requirements

#### Access & layout

- **FR-001**: The Dashboard MUST be reachable only by authenticated users; unauthenticated users MUST be redirected to sign in.
- **FR-002**: The Dashboard MUST require completed onboarding; users who have not finished onboarding MUST be routed to onboarding instead.
- **FR-003**: The Dashboard MUST present a personalized greeting that includes the user's name and adapts to time of day.
- **FR-004**: The Dashboard MUST be organized as a responsive grid of independent widgets that reflows correctly across mobile, tablet, laptop, desktop, and wide breakpoints.
- **FR-005**: Every widget MUST independently render loading (skeleton), empty (instructive with a next action), and error (friendly, actionable, retryable) states without affecting sibling widgets.
- **FR-006**: The Dashboard MUST be fully bilingual (Arabic and English) with correct RTL/LTR mirroring and locale-appropriate number/date/unit formatting; no user-facing string may be hardcoded.

#### Today's plan

- **FR-007**: The Dashboard MUST display a summary of the user's plan for today, including (when available) the workout focus, planned meals, hydration target, recovery guidance, and daily tasks.
- **FR-008**: The today's-plan summary MUST provide a way to view the full plan and MUST reflect the user's current day based on their locale/timezone.

#### Progress widgets

- **FR-009**: The Dashboard MUST display a Calories Overview showing calories consumed today relative to the user's target.
- **FR-010**: The Dashboard MUST display Protein Progress toward the user's daily protein target.
- **FR-011**: The Dashboard MUST display Workout Progress for the current period (e.g., workouts completed today/this week).
- **FR-012**: The Dashboard MUST display the user's latest Recovery Score and its recent trend when available.
- **FR-013**: The Dashboard MUST display a Weekly Goal widget showing progress toward the user's planned training days for the current week.
- **FR-014**: The Dashboard MUST display a Streak widget showing the user's current count of consecutive active days.
- **FR-015**: Progress widgets that visualize quantities MUST convey status through more than color alone (e.g., labels, numbers, or icons) to satisfy accessibility.

#### Quick actions

- **FR-016**: The Dashboard MUST provide Quick Actions for the most common daily tasks (at minimum: start a workout, log a meal, log water, and view the plan).
- **FR-017**: Each Quick Action MUST route to the feature that owns it, and actions for features not yet available MUST show a clear "coming soon" state rather than a dead end or error.
- **FR-018**: Every major destination reachable from the Dashboard MUST be reachable within the constitution's navigation limits (any major feature within 3 clicks, max depth 3, no dead ends).

#### AI recommendation

- **FR-019**: The Dashboard MUST display exactly one personalized AI recommendation surfaced through the AI Intelligence Layer, including the recommendation text, a reason, and a suggested action.
- **FR-020**: The AI recommendation MUST reference the user's own context (profile, history, goals, recovery, or preferences) and use the AI Coach visual treatment (the reserved AI gradient), which MUST NOT be used by any non-AI widget.
- **FR-021**: The AI recommendation widget MUST show a loading state while generating and a friendly fallback when the AI layer is unavailable or the user lacks sufficient context, without blocking other widgets.
- **FR-022**: The user MUST be able to act on the suggested action (routing to the owning feature) and to request a fresh recommendation.

#### Notifications

- **FR-023**: The Dashboard MUST provide an entry point to a Notifications Center that indicates the presence of unread notifications.
- **FR-024**: The Notifications Center MUST list notifications newest-first, distinguish read from unread, allow marking items as read, and show an instructive empty state when there are none.

#### Data freshness & integrity

- **FR-025**: Dashboard widgets MUST reflect the latest available data when the user returns after completing an action that changes it (no indefinitely stale values).
- **FR-026**: The Dashboard MUST show only the signed-in user's own data and MUST never expose another user's data.
- **FR-027**: All widgets MUST honor the user's reduced-motion preference by minimizing or disabling number/progress animations.

### Key Entities *(include if feature involves data)*

- **Dashboard Summary**: The aggregate view assembled for a user for a given day — greeting context, today's plan, progress metrics (calories, protein, workouts, recovery, weekly goal, streak), and the current AI recommendation. Derived from existing user, workout, nutrition, recovery, habit, and AI-layer data; not a new persisted record.
- **Today's Plan**: The user's plan for the current day — workout focus and items, meals (with calories/protein), hydration target, recovery guidance, and tasks. Produced by the AI Intelligence Layer.
- **Progress Metric**: A single measurable value with its target and period (e.g., calories consumed vs. target today; workouts completed vs. planned this week), used to render a progress widget.
- **Recovery Score**: The user's latest recovery value and recent trend.
- **Streak**: The user's count of consecutive active days.
- **AI Recommendation**: A personalized suggestion (type, recommendation, reason, suggested action, optional confidence) generated by the AI Intelligence Layer.
- **Notification**: A user-directed message with a type, content, timestamp, and read/unread status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A returning onboarded user can understand today's plan and their current progress within 5 seconds of the Dashboard becoming interactive, without scrolling on a laptop-sized screen for the primary widgets.
- **SC-002**: The Dashboard reaches interactive state in under 2 seconds on a standard connection (aligned with the platform performance budget).
- **SC-003**: A user can launch any of the core daily actions (start workout, log meal, log water, view plan) in a single click/tap from the Dashboard.
- **SC-004**: Every widget renders a skeleton while loading, an instructive empty state when its data source is empty, and a retryable error state on failure — verified for 100% of widgets.
- **SC-005**: The Dashboard passes accessibility checks with zero violations (WCAG AA contrast, full keyboard operability, visible focus, 44×44px minimum targets, information not conveyed by color alone) in both Arabic and English.
- **SC-006**: The Dashboard renders correctly in Arabic (RTL) and English (LTR) with no clipped, overlapping, or mis-mirrored elements, and no hardcoded strings, across all defined breakpoints.
- **SC-007**: When the AI layer is unavailable, the Dashboard still renders all non-AI widgets successfully and the recommendation widget shows a friendly fallback — the overall Dashboard never fails to load because of the AI layer.
- **SC-008**: 90% of test users correctly identify their top recommended action and their current streak on first view without assistance.
- **SC-009**: After completing a data-changing action (e.g., logging a meal), the corresponding widget reflects the change on the user's next Dashboard view in 100% of cases.

## Assumptions

- **Builds on Milestones 1–3**: The design system, i18n/RTL foundation, reusable component library, authentication, route protection, session handling, and onboarding all exist and are reused; this milestone does not re-implement them.
- **Data sources already exist**: Workouts, nutrition logs, recovery scores, habits, and streaks are already produced by earlier milestones and are available to summarize; the Dashboard reads and aggregates them rather than creating them.
- **AI via the Intelligence Layer only**: Daily plan and recommendations come exclusively through the existing AI Intelligence Layer (Context → Memory → Prompt Builder → Model Router); the Dashboard makes no direct model calls and hardcodes no prompts.
- **Targets consumer users**: The primary audience is the standard end user; admin-only surfaces are out of scope for this milestone.
- **Feature routing may include "coming soon"**: Some Quick Action destinations (e.g., full workout or nutrition logging) are owned by later milestones; until those ship, their actions present a clear "coming soon" state.
- **Notifications data model**: A basic notifications capability is assumed for this milestone; if no notification data source exists yet, the Notifications Center (P3) may be delivered with a minimal backing source and can be the last story implemented.
- **Targets/goals derive from the profile/onboarding**: Calorie, protein, hydration, and weekly training-day targets come from the user's profile and onboarding answers.
- **Analytics**: User-facing Dashboard interactions (widget views, Quick Action activations) are captured by the platform analytics tooling for later product measurement.

## Dependencies

- **Milestone 1 (Foundation)**: design tokens, component library, i18n/RTL, layout shell.
- **Milestone 2 (AI Intelligence Platform)**: daily/weekly plan generation, recommendation generation, and the assembled user context.
- **Milestone 3 (Authentication & User Management)**: authenticated session, route protection, onboarding completion, and profile/preference data (including preferred language and targets).

## Out of Scope

- Creating or editing workouts, logging meals/water, or any feature-owned data entry (owned by Milestones 5, 7, and later) — the Dashboard only links to these.
- The full plan editor and full analytics dashboards (later milestones); the Dashboard shows summaries only.
- Push/email notification delivery infrastructure; this milestone covers the in-app Notifications Center surface only.
- Admin dashboards and any role-specific home beyond the standard user.
