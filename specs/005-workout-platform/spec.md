# Feature Specification: Workout Platform

**Feature Branch**: `005-workout-platform`

**Created**: 2026-07-05

**Status**: Draft

**Input**: User description: "Read COACHAK_WEB_EXECUTION_PLAN.md and create a specification for MILESTONE 5: WORKOUT PLATFORM"

## Overview

The Workout Platform is Coachak's complete workout management system — the feature surface that lets signed-in users discover exercises, run live training sessions, review their history, track personal records, and organize recurring training through templates and a weekly schedule. It exists to answer four questions for the user:

1. **What can I do?** (exercise library and exercise details)
2. **What am I doing right now?** (live workout session with set logging and rest timing)
3. **What have I done?** (workout history and personal records)
4. **What should I repeat?** (workout templates, favorites, and weekly schedule)

The platform builds on authentication, onboarding (equipment, injuries, workout days), and the app shell from earlier milestones. It is a user-owned training surface: users browse a shared exercise catalog, log their own workouts and sets, and manage their own templates, favorites, and schedule. It does not run real-time camera form analysis (Milestone 6) or generate AI workout plans (Milestone 8); it may link to those capabilities when they exist but must remain fully usable without them.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse and understand exercises (Priority: P1)

A signed-in user opens the Exercise Library to discover movements they can perform with their available equipment. They search and filter by category, muscle group, and difficulty, browse exercise cards, and open an exercise to read instructions, targeted muscles, common mistakes, and optional demonstration media before deciding to train.

**Why this priority**: Without a discoverable exercise catalog, users cannot start meaningful workouts. This story is independently valuable as a reference library and is the entry point for every other workout flow.

**Independent Test**: Sign in, open the Exercise Library, search and filter exercises, open an exercise detail page, and verify content renders in both Arabic (RTL) and English (LTR) with skeleton loading, empty, and error states where applicable.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they open the Exercise Library, **Then** they see a searchable, filterable list of exercises with name, category, muscle group, and difficulty.
2. **Given** the user applies filters or search terms, **When** results load, **Then** only matching exercises are shown and filters can be cleared to restore the full list.
3. **Given** the user selects an exercise, **When** the detail view opens, **Then** they see instructions, targeted muscles, difficulty, and common mistakes (and optional demo media when available).
4. **Given** the library is loading, **When** the page first renders, **Then** skeleton placeholders appear instead of a blank page.
5. **Given** no exercises match the current filters, **When** the list resolves, **Then** an instructive empty state explains how to adjust search or filters.
6. **Given** an Arabic-preference user, **When** they browse the library and an exercise detail, **Then** all copy is Arabic, layout mirrors correctly in RTL, and numerals/units format appropriately.

---

### User Story 2 - Complete a live workout session (Priority: P1)

A signed-in user starts a workout — from an exercise, a template, or a blank session — and moves through exercises while logging sets (reps and weight), using a rest timer between sets, and finishing with a workout summary. Progress is saved so history and personal records can update.

**Why this priority**: The live session is the core training loop and the primary reason users open the Workout Platform. It delivers standalone value once exercises exist and is the MVP that makes Coachak a workout app, not only a library.

**Independent Test**: Start a workout, log at least two sets across two exercises, use the rest timer, complete the session, and confirm the summary shows duration, exercises, sets, and volume; verify the session appears in history afterward.

**Acceptance Scenarios**:

1. **Given** a signed-in user on an exercise or template, **When** they choose to start a workout, **Then** a live session begins with the first planned exercise visible and ready for set entry.
2. **Given** an active session, **When** the user logs a set with reps and weight, **Then** the set is recorded in order and displayed in the current exercise's set list.
3. **Given** the user completes a set, **When** they start the rest timer, **Then** a visible countdown runs, can be skipped or adjusted, and respects reduced-motion preferences.
4. **Given** an active session with multiple exercises, **When** the user advances, **Then** they can move to the next exercise or add/remove exercises without losing prior logged sets.
5. **Given** the user finishes the session, **When** they confirm completion, **Then** they see a workout summary (duration, exercises, sets, total volume) and the session is persisted to their history.
6. **Given** the user leaves mid-session without completing, **When** they return, **Then** they are offered to resume the in-progress session or discard it — partial data is not silently lost without user choice.
7. **Given** a network or save failure during the session, **When** an error occurs, **Then** the user sees a friendly retry option and locally captured sets are not discarded without confirmation.

---

### User Story 3 - Review workout history (Priority: P2)

A signed-in user opens Workout History to see past training sessions ordered by date, opens any session to review exercises, sets, duration, and volume, and understands their training consistency over time.

**Why this priority**: History turns sessions into long-term progress data and feeds the Dashboard, AI context, and personal records. It is valuable after Story 2 but not required to complete a first workout.

**Independent Test**: Complete at least one workout, open Workout History, verify the session appears with correct summary data, drill into detail, and confirm empty state for a user with no history.

**Acceptance Scenarios**:

1. **Given** a user with completed workouts, **When** they open Workout History, **Then** sessions are listed newest-first with name, date, duration, and key stats.
2. **Given** the user selects a history entry, **When** the detail view opens, **Then** they see every exercise, set (reps/weight), and session totals for that workout.
3. **Given** a user with no completed workouts, **When** they open Workout History, **Then** they see an instructive empty state with a clear action to start their first workout.
4. **Given** history is loading, **When** the page renders, **Then** skeleton rows appear and errors on a single fetch show a retryable message without breaking the shell.

---

### User Story 4 - Track personal records (Priority: P2)

A signed-in user sees personal records (PRs) per exercise — best weight, reps, or volume — updated when they beat a prior best during a session, with clear celebration at the moment of achievement and a dedicated view to browse all PRs.

**Why this priority**: PRs drive motivation and retention. They depend on logged sets (Story 2) but can be tested independently once sample workouts exist.

**Independent Test**: Log a set that exceeds a previous best for an exercise and confirm PR recognition during the session and in the PR list; verify no false PR when performance does not improve.

**Acceptance Scenarios**:

1. **Given** a user logs a set that exceeds their previous best for that exercise, **When** the set is saved, **Then** the session UI indicates a new personal record for the relevant metric.
2. **Given** a user opens Personal Records, **When** the view loads, **Then** they see their best performances grouped by exercise with date achieved.
3. **Given** a user with no prior records for an exercise, **When** they complete their first logged set, **Then** it is stored as the baseline record without erroneous "improvement" messaging.
4. **Given** a tie with an existing record, **When** the set is saved, **Then** the system does not claim a new PR unless the user strictly beat the prior value per defined rules.

---

### User Story 5 - Reuse templates and plan the week (Priority: P3)

A signed-in user creates workout templates (named collections of exercises with default set targets), saves them for reuse, assigns templates to days on a weekly schedule aligned with their onboarding workout days, and starts sessions directly from the planner.

**Why this priority**: Templates and weekly planning reduce friction for repeat training but are not required for a user's first ad-hoc session. They complete the "Workout Plans" and "Weekly Schedule" deliverables.

**Independent Test**: Create a template with multiple exercises, assign it to a weekday on the weekly schedule, start a session from the planner, and confirm the session pre-populates with template exercises.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they create a workout template, **Then** they can name it, add exercises, and optionally define default set/rep targets.
2. **Given** saved templates, **When** the user opens the template list, **Then** they can edit, duplicate, or delete their own templates.
3. **Given** the weekly schedule view, **When** the user assigns a template to a day, **Then** that day shows the planned workout and respects the user's configured workout days from onboarding.
4. **Given** a scheduled day, **When** the user starts the planned workout, **Then** a live session opens with the template's exercises pre-loaded.
5. **Given** a template references an exercise that is later unavailable, **When** the user starts the session, **Then** they see a clear message and can substitute or remove the exercise without blocking the session.

---

### User Story 6 - Favorite exercises for quick access (Priority: P3)

A signed-in user marks exercises as favorites from the library or detail view and filters the library to favorites for faster access during planning and sessions.

**Why this priority**: Favorites improve repeat-user efficiency but are optional for first-time training. Lowest priority within this milestone.

**Independent Test**: Favorite an exercise, filter the library to favorites only, unfavorite, and confirm the list updates; verify favorites persist across sessions.

**Acceptance Scenarios**:

1. **Given** a user viewing an exercise, **When** they toggle favorite, **Then** the exercise is added to or removed from their favorites immediately with accessible feedback.
2. **Given** a user with favorites, **When** they filter the library to favorites, **Then** only favorited exercises appear.
3. **Given** a user with no favorites, **When** they open the favorites filter, **Then** they see an instructive empty state prompting them to favorite exercises they use often.

---

### Edge Cases

- **Unauthenticated access**: Visitors to workout routes are redirected to sign in; no workout data is shown without authentication.
- **Incomplete onboarding**: Users who have not finished onboarding are routed to onboarding before accessing workout features that depend on equipment/injury preferences.
- **Empty exercise catalog**: If no exercises exist (e.g., fresh environment), the library shows an admin/data empty state rather than a broken page.
- **Mid-session connectivity loss**: Set logging queues or retries locally where possible; the user is never left uncertain whether data saved.
- **Abandoned sessions**: In-progress sessions can be resumed or discarded explicitly; stale sessions expire after a reasonable period with user notification.
- **Unit consistency**: Weight display uses the user's preferred unit (assumed kilograms by default, with profile-level preference when available); conversions are consistent within a session.
- **Injury/equipment constraints**: Exercises incompatible with the user's onboarding injuries or equipment MAY be visually flagged or deprioritized; blocking is optional but warnings must not be color-only.
- **Concurrent sessions**: Only one active workout session per user at a time; starting a new session prompts to finish or discard the existing one.
- **Very large history**: History and library lists paginate or load incrementally so performance remains acceptable.
- **Reduced motion**: Rest timer and session transitions honor reduced-motion preferences.
- **RTL/LTR**: Session controls, timers, and set tables mirror correctly in Arabic without breaking numeric alignment.

## Requirements *(mandatory)*

### Functional Requirements

#### Access & navigation

- **FR-001**: All Workout Platform routes MUST require authentication; unauthenticated users MUST be redirected to sign in.
- **FR-002**: Users who have not completed onboarding MUST be routed to onboarding before using workout planning features that depend on profile data (equipment, injuries, workout days).
- **FR-003**: The Workout Platform MUST be reachable from the app shell navigation (Workouts) and from Dashboard Quick Actions ("Start Workout") implemented in Milestone 4.
- **FR-004**: Every workout screen MUST be fully bilingual (Arabic and English) with correct RTL/LTR mirroring; no user-facing string may be hardcoded.

#### Exercise library & details

- **FR-005**: The system MUST provide an Exercise Library listing exercises with at minimum: name, category, muscle group, and difficulty.
- **FR-006**: Users MUST be able to search exercises by name and filter by category, muscle group, and difficulty.
- **FR-007**: The library MUST support pagination or incremental loading so large catalogs remain performant.
- **FR-008**: Each exercise MUST have a detail view showing instructions, targeted muscles, difficulty, and common mistakes; optional demonstration media MUST display when available.
- **FR-009**: Library and detail views MUST show skeleton loading states, instructive empty states, and retryable error states independently.

#### Live workout session

- **FR-010**: Users MUST be able to start a workout session from an exercise, a template, a scheduled plan, or a blank/custom session.
- **FR-011**: During a session, users MUST log sets with reps and weight (or bodyweight indication when weight is zero/not applicable).
- **FR-012**: The session MUST display exercises in order and allow advancing, skipping, adding, or removing exercises without losing already-logged sets.
- **FR-013**: The session MUST include a rest timer between sets with start, skip, and optional adjustment; timer state MUST be visible and accessible (not color-only).
- **FR-014**: Users MUST be able to complete a session and view a summary showing duration, exercises performed, sets logged, and total volume.
- **FR-015**: Completed sessions MUST be persisted and associated only with the authenticated user.
- **FR-016**: In-progress sessions MUST be resumable or discardable; only one active session per user is allowed at a time.
- **FR-017**: Session UI MUST meet accessibility requirements: keyboard operability, visible focus, minimum 44×44px touch targets, and reduced-motion support.

#### Workout history

- **FR-018**: Users MUST be able to view a chronological list of their completed workout sessions, newest first.
- **FR-019**: Each history entry MUST open to a detail view showing exercises, sets, duration, and volume for that session.
- **FR-020**: History MUST show an instructive empty state when the user has no completed workouts.

#### Personal records

- **FR-021**: The system MUST track personal records per user per exercise for defined metrics (at minimum: max weight for a set, max reps at a given weight, and/or session volume — exact metric rules documented in planning).
- **FR-022**: When a user beats an existing record during a session, the UI MUST indicate a new personal record at save time.
- **FR-023**: Users MUST be able to browse all current personal records in a dedicated view.

#### Templates & weekly schedule

- **FR-024**: Users MUST be able to create, edit, duplicate, and delete workout templates containing an ordered list of exercises with optional default set targets.
- **FR-025**: Users MUST be able to view a weekly schedule aligned with their configured workout days and assign templates to specific days.
- **FR-026**: Starting a workout from a scheduled template MUST pre-load the template's exercises into a live session.
- **FR-027**: Template and schedule views MUST handle missing or unavailable exercises gracefully with substitution or removal options.

#### Favorites

- **FR-028**: Users MUST be able to mark and unmark exercises as favorites from the library or exercise detail.
- **FR-029**: Users MUST be able to filter the Exercise Library to show only favorited exercises.

#### Data integrity & privacy

- **FR-030**: All workout data (sessions, sets, templates, favorites, records, schedule) MUST be scoped to the authenticated user; users MUST never see another user's data.
- **FR-031**: Dashboard and AI context consumers MUST be able to read completed workout summaries from this milestone's persisted sessions (no duplicate logging surfaces).

### Key Entities *(include if feature involves data)*

- **Exercise**: A catalog movement with name, category, muscle group, difficulty, instructions, common mistakes, and optional media. Shared across users; seeded/admin-managed.
- **Workout Session**: A single training event for a user — name, start/end time, duration, status (in-progress, completed, abandoned), and aggregate stats (volume, calories if estimated).
- **Workout Set**: One logged set within a session — linked exercise, reps, weight, set order, and optional notes.
- **Workout Template**: A user-owned reusable plan — name, ordered list of exercises, optional default set/rep/weight targets.
- **Weekly Schedule Entry**: Assignment of a template (or rest day marker) to a weekday for a user, aligned with onboarding workout days.
- **Personal Record**: A user's best performance for an exercise on a defined metric, with value, achieved date, and source session.
- **Favorite Exercise**: A user-to-exercise bookmark for quick library access.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A signed-in user can find an exercise and start logging sets within 60 seconds of opening the Workout Platform for the first time (with a populated catalog).
- **SC-002**: A user can complete a multi-exercise session (at least 2 exercises, 3 sets total), use the rest timer, and see the session in history within the same visit.
- **SC-003**: 100% of workout screens render skeleton, empty, and error states as specified — no blank pages during loading or failure.
- **SC-004**: Workout Platform screens pass accessibility checks with zero WCAG AA violations in both Arabic and English, including session controls and rest timer.
- **SC-005**: Exercise library search and filters return results within 1 second of user input on a standard connection for catalogs up to 500 exercises.
- **SC-006**: After completing a workout, the Dashboard workout progress widget reflects the new session on the user's next Dashboard visit in 100% of test cases.
- **SC-007**: Personal record detection matches manual calculation for max-weight and max-rep scenarios in 100% of seeded test cases.
- **SC-008**: 90% of test users successfully resume an interrupted session or explicitly discard it without data confusion.
- **SC-009**: Weekly schedule and template flows allow a repeat user to start a pre-planned workout in under 30 seconds from the Workouts home.

## Assumptions

- **Builds on Milestones 1–4**: Design system, i18n/RTL, auth, onboarding (equipment, injuries, workout days), app shell, and Dashboard quick actions exist and are reused.
- **Exercise catalog is seeded**: A baseline exercise catalog exists (admin/seed); users do not create catalog exercises in this milestone — admin exercise management may exist from Milestone 3 but is not a user-facing requirement here.
- **Basic workout persistence exists**: Database tables for workouts, exercises, and sets exist from earlier milestones; this milestone adds user-facing flows and may extend the schema for templates, favorites, PRs, and schedule.
- **Weight unit**: Kilograms are the default display unit unless the user profile later defines a preference; planning will confirm unit handling.
- **Calories burned**: Session summary may show estimated calories when calculable from duration/profile; precise calorie models are not critical for MVP.
- **No live camera coaching**: Real-time form analysis, rep counting via camera, and Arabic voice guidance belong to Milestone 6 (Vision AI) and are not required here; exercise detail media may be static video/image when available.
- **No AI plan generation**: AI-generated workout plans belong to Milestone 8; templates and manual weekly scheduling cover "Workout Plans" for this milestone.
- **Single active session**: Users train one session at a time on one device; multi-device concurrent session sync is out of scope.
- **Offline-first is limited**: Sessions should tolerate brief connectivity loss with retry, but full offline mode is not required for MVP.

## Dependencies

- **Milestone 1 (Foundation)**: design tokens, component library, i18n/RTL, layout shell, workout-related UI patterns from the design system (workout cards, timeline, rest timer, set counter, PR badge, empty states).
- **Milestone 3 (Authentication & User Management)**: authenticated session, route protection, onboarding profile (equipment, injuries, workout days), admin exercise seeding.
- **Milestone 4 (Dashboard & User Home)**: "Start Workout" quick action routes into this platform; dashboard workout progress reads completed sessions.

## Out of Scope

- **Vision AI / live form analysis** (Milestone 6): camera, MediaPipe, pose detection, rep counting via vision, form scoring, Arabic voice cues during movement.
- **AI-generated workout or nutrition plans** (Milestone 8): personalized plan generation via the AI Intelligence Layer; this milestone uses manual templates and scheduling only.
- **Nutrition logging** (Milestone 7): meal tracking, macros, water — only linked from Dashboard quick actions as external routes.
- **Analytics dashboards** (Milestone 9): advanced charts, consistency scores, monthly reports — history and PRs here are inputs, not full analytics.
- **Community features** (Milestone 10): sharing workouts to a feed, challenges, leaderboards — optional share on summary is deferred unless explicitly added in planning.
- **User-created catalog exercises**: users manage templates and sessions, not the global exercise catalog.
- **Wearable integrations**: heart rate, automatic rep detection from devices.
- **Trainer/admin coaching workflows**: assigning workouts to other users.
