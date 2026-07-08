# Feature Specification: AI Intelligence Platform (Milestone 2)

**Feature Branch**: `002-ai-intelligence-platform`

**Created**: 2026-07-04

**Status**: Draft

**Input**: User description: "read COACHAK_WEB_EXECUTION_PLAN.md and create a specification for MILESTONE 2: AI INTELLIGENCE PLATFORM"

## Overview

Milestone 2 builds the **intelligence layer that powers every AI feature in Coachak** — before
any user-facing AI feature exists. It is backend infrastructure only: no UI, no chat screen,
no camera. Its purpose is to guarantee that, from this point forward, no AI feature can talk
to a model directly. Every intelligent response in the product must flow through one mediated
pipeline:

User request → **Context Engine** → **Memory Engine** → **Prompt Builder** → **Model Router**
→ Model (Gemini today, others tomorrow) → **structured, validated JSON** → the feature.

This milestone exists because the platform's promise is a personal trainer that "understands
me." That is only possible if every AI call is automatically enriched with the user's full
context and long-term memory, produces predictable structured output, and can switch models
by configuration alone. Scattering direct model calls across features would make
personalization, safety, cost control, and model portability impossible.

Scope is bounded to Epics 2.1–2.6 of the execution plan:

1. Context Engine
2. Memory Engine
3. Prompt Builder
4. Model Router
5. Recommendation Engine
6. Planner Engine

Because the feature milestones that produce real data (Workouts M5, Nutrition M7, Vision M6)
come later, this milestone is built and validated against the documented data contracts using
representative/sample data. The engines are designed so that when real data arrives, no
architectural change is needed.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Complete Context Assembly for Every AI Request (Priority: P1)

As the **AI platform**, before any model is called I must assemble a single, complete context
object describing the user — profile, goals, recent workout history, nutrition history,
recovery, streak, progress, form scores, and preferences — so that every downstream AI
response is personalized rather than generic.

**Why this priority**: Context is the foundation of the AI-Platform Mediation principle and
the whole "understands me" promise. Nothing else in the milestone can be personalized without
it. This is the smallest slice that delivers value: a reliable, reusable context object.

**Independent Test**: Given a user identifier (and sample data via the data contracts), request
a context object and verify it contains every required category, is internally consistent, and
is produced within the performance budget — with graceful handling when a data source is empty.

**Acceptance Scenarios**:

1. **Given** a user with sample profile, workout, nutrition, recovery, and preference data,
   **When** the Context Engine is asked to build context, **Then** it returns a single object
   containing all required categories with clearly typed fields.
2. **Given** a user missing one or more data categories (e.g., no nutrition logged yet),
   **When** context is built, **Then** the missing categories are represented explicitly
   (empty/known-absent) rather than causing an error or silent omission.
3. **Given** any AI request in the platform, **When** it is processed, **Then** it is rejected
   or flagged if it attempts to proceed without an assembled context object.
4. **Given** a request for context, **When** it completes, **Then** it does not expose raw
   personally-identifying data beyond what the pipeline requires, and sensitive fields are
   minimized before leaving the platform boundary.

---

### User Story 2 - Mediated Generation with Structured, Model-Agnostic Output (Priority: P1)

As the **AI platform**, I must convert an assembled context into an optimized prompt, route it
to a configurable model provider, and return a schema-validated structured result — so that
features receive predictable JSON they can render safely, and the underlying model can be
swapped without touching feature code.

**Why this priority**: This is the core of the mediation pipeline (Prompt Builder + Model
Router). Together with Story 1 it forms the minimum viable intelligence platform: a
context-aware, structured, model-portable response. It is P1 because every AI feature depends
on it.

**Independent Test**: Given an assembled context and a request type, verify the platform
produces a valid prompt (system + user + output schema), routes it to the configured model,
and returns output that validates against the declared schema; then change the configured
model and verify the same request still works with no code change.

**Acceptance Scenarios**:

1. **Given** an assembled context and a request type, **When** the Prompt Builder runs, **Then**
   it produces a system prompt, a user prompt, and a declared output schema — with no prompt
   text originating from the frontend or feature layer.
2. **Given** a built prompt, **When** the Model Router dispatches it, **Then** the model
   response is validated against the declared schema before being returned, and invalid or
   unparseable responses are handled (repaired or rejected) rather than passed through.
3. **Given** the platform is configured to use a different supported model provider, **When**
   the same request is made, **Then** it succeeds using only configuration changes (no feature
   or pipeline code changes).
4. **Given** a model provider is unavailable or times out, **When** a request is made, **Then**
   the platform fails gracefully with a typed error and does not leak raw provider errors to
   callers.
5. **Given** any generated response, **When** it is returned to a feature, **Then** it is
   structured JSON conforming to the request's schema — never free-form text handed straight
   to the UI.

---

### User Story 3 - Long-Term Memory (Priority: P2)

As the **AI platform**, I must remember durable facts about each user — preferred workout time,
favorite exercises, disliked meals, training frequency, sleep habits — and retrieve the most
relevant memories quickly, so that AI responses reflect who the user is over time, not just
today's request.

**Why this priority**: Long-term memory is what elevates the product from "smart responses" to
"a coach that knows me." It materially improves every recommendation and plan, but the pipeline
(Stories 1–2) can function without it, so it is P2.

**Independent Test**: Store several memories for a user, then request the most relevant memories
for a given situation and verify the correct ones are returned within the retrieval performance
budget; confirm memory is incorporated into assembled context.

**Acceptance Scenarios**:

1. **Given** new durable information about a user, **When** the platform records it, **Then** it
   is persisted and associated with that user for future retrieval.
2. **Given** a stored set of memories, **When** the platform retrieves memories relevant to a
   situation, **Then** the most relevant items are returned within the retrieval performance
   budget.
3. **Given** memory exists for a user, **When** context is assembled (Story 1), **Then** relevant
   long-term memory is included in the context object.
4. **Given** a user requests deletion of their data, **When** the request is processed, **Then**
   their stored memories can be fully removed.

---

### User Story 4 - Context-Aware Recommendations (Priority: P2)

As the **AI platform**, I must generate intelligent, context-aware recommendations — workout,
nutrition, recovery, hydration, and sleep — as structured output, so that features and the
future AI coach can present specific, personalized guidance with a stated reason.

**Why this priority**: Recommendations are the first concrete "intelligent" capability features
will consume (e.g., the Dashboard's AI recommendation widget in M4). It depends on Stories 1–2
and benefits from Story 3, so it is P2.

**Independent Test**: For a user with a given context, request each recommendation type and
verify the output is structured, references the user's context (is not generic), includes a
reason, and changes appropriately when the context changes.

**Acceptance Scenarios**:

1. **Given** a user context, **When** a recommendation of a given type is requested, **Then** the
   platform returns a structured recommendation that includes the recommendation, a reason, and
   a suggested action.
2. **Given** two users with materially different contexts, **When** the same recommendation type
   is requested, **Then** the recommendations differ in line with their contexts (not identical
   boilerplate).
3. **Given** a recommendation is generated, **When** inspected, **Then** it references concrete
   elements of the user's history/goals rather than generic advice.

---

### User Story 5 - Adaptive Daily & Weekly Planning (Priority: P3)

As the **AI platform**, I must generate daily and weekly plans — workout plan, meal plan,
recovery plan, and daily tasks — as structured output that adapts to the user's progress, so
that the future coach can hand the user a coherent plan rather than isolated tips.

**Why this priority**: Planning is the most advanced synthesis capability and composes context,
memory, and recommendations. It is valuable but depends on the earlier stories, so it is P3.

**Independent Test**: For a user context, request a daily and a weekly plan and verify each is
structured, internally coherent, and changes appropriately when the user's progress/context
changes.

**Acceptance Scenarios**:

1. **Given** a user context, **When** a daily plan is requested, **Then** the platform returns a
   structured plan covering the day's workout, meals, hydration, and recovery/sleep guidance.
2. **Given** a user context, **When** a weekly plan is requested, **Then** the platform returns a
   structured multi-day plan that is internally consistent.
3. **Given** a user's progress changes between requests, **When** a new plan is generated, **Then**
   the plan adapts to reflect the changed progress.

---

### Edge Cases

- **Brand-new user with almost no data**: context assembly and generation must still succeed
  using sensible defaults and clearly-marked absent categories (cold-start).
- **Model returns malformed or non-conforming output**: the platform must attempt a bounded
  repair and, failing that, return a typed error — never pass malformed data to a feature.
- **Model provider outage, timeout, or rate limit**: fail gracefully with a typed error and
  appropriate retry/backoff; never block indefinitely.
- **Very large context**: the platform must keep prompts within model limits (summarize/trim
  via memory relevance) without dropping required categories silently.
- **Conflicting or stale data across sources**: context assembly must resolve or clearly flag
  inconsistencies rather than emit contradictory context.
- **User data deletion / privacy request**: all stored memory and derived data for a user must
  be removable.
- **Sensitive health data**: only the minimum necessary user data leaves the platform boundary
  toward an external model; nothing beyond what the request requires.
- **Concurrent requests for the same user**: memory writes and context reads must remain
  consistent under concurrency.

## Requirements *(mandatory)*

### Functional Requirements

**Context Engine (US1)**

- **FR-001**: The platform MUST assemble a single context object per AI request containing, at
  minimum: user profile, goals, workout history, nutrition history, recovery, streak, progress,
  form scores, and preferences.
- **FR-002**: The platform MUST represent absent data categories explicitly (known-empty) rather
  than omitting them silently or erroring.
- **FR-003**: The platform MUST make context assembly reusable by all AI capabilities (a single
  shared mechanism, not per-feature reimplementations).
- **FR-004**: The platform MUST prevent any AI generation from proceeding without an assembled
  context object.

**Prompt Builder (US2)**

- **FR-005**: The platform MUST convert a context object plus a request type into an optimized
  prompt consisting of a system prompt, a user prompt, and a declared output schema.
- **FR-006**: The platform MUST own all prompt text centrally; prompts MUST NOT originate from
  the frontend or feature layer, and MUST NOT be hardcoded outside the Prompt Builder.
- **FR-007**: The platform MUST version or centrally manage prompt templates so they can evolve
  without changing feature code.

**Model Router (US2)**

- **FR-008**: The platform MUST route generation requests to a configurable model provider,
  supporting the current provider (Gemini) and allowing additional providers to be added later.
- **FR-009**: Switching the active model provider MUST require configuration changes only — no
  feature or pipeline code changes.
- **FR-010**: The platform MUST validate every model response against the request's declared
  output schema before returning it, attempting bounded repair and otherwise returning a typed
  error.
- **FR-011**: The platform MUST handle provider unavailability, timeouts, and rate limits with
  typed errors and appropriate retry/backoff, never leaking raw provider errors to callers.
- **FR-012**: The platform MUST return structured JSON to callers for every request; free-form
  model text MUST NOT be passed directly to features/UI.

**Memory Engine (US3)**

- **FR-013**: The platform MUST persist durable, long-term facts about a user (e.g., preferred
  workout time, favorite exercises, disliked meals, training frequency, sleep habits).
- **FR-014**: The platform MUST retrieve the memories most relevant to a given situation.
- **FR-015**: The platform MUST incorporate relevant long-term memory into the assembled context.
- **FR-016**: The platform MUST allow complete removal of a user's stored memory on request.

**Recommendation Engine (US4)**

- **FR-017**: The platform MUST generate context-aware recommendations for at least: workout,
  nutrition, recovery, hydration, and sleep.
- **FR-018**: Each recommendation MUST be structured and include the recommendation, a reason,
  and a suggested action.
- **FR-019**: Recommendations MUST reflect the user's specific context and change when the
  context changes.

**Planner Engine (US5)**

- **FR-020**: The platform MUST generate a structured daily plan covering workout, meals,
  hydration, and recovery/sleep.
- **FR-021**: The platform MUST generate a structured weekly plan that is internally consistent.
- **FR-022**: Plans MUST adapt to changes in the user's progress and context.

**Cross-Cutting (mediation, observability, privacy)**

- **FR-023**: All AI capabilities (recommendations, plans, and future chat/vision-summary) MUST
  use the single mediated pipeline (Context → Memory → Prompt → Model Router → structured
  output); direct model access from features is prohibited.
- **FR-024**: The platform MUST record telemetry for each AI request (request type, model used,
  latency, success/failure, token/cost indicators) without storing sensitive raw content beyond
  what is required.
- **FR-025**: The platform MUST minimize the user data sent to any external model to only what
  the request requires.
- **FR-026**: The platform MUST expose its capabilities to the rest of the system through a
  stable internal contract so features consume intelligence without knowing model details.
- **FR-027**: The platform MUST be resilient to partial data and degrade gracefully (cold-start
  and missing-source handling) across every capability.

### Key Entities *(data involved)*

- **Context Object**: The complete, typed snapshot assembled per request (profile, goals,
  workout/nutrition history, recovery, streak, progress, form scores, preferences, relevant
  memory). Transient; not necessarily persisted.
- **User Memory**: A durable fact or summary about a user, with enough associated information to
  judge its relevance to a future situation, owned per user and fully deletable.
- **Prompt Template**: A centrally-managed definition that turns a context + request type into a
  system prompt, user prompt, and output schema; versioned/managed by the platform.
- **Model Provider Configuration**: The selectable, configurable definition of which model
  backs the platform and its parameters; swappable without code changes.
- **AI Request/Response Record**: A telemetry record of a mediated request — type, model,
  latency, outcome, and cost indicators — excluding unnecessary sensitive content.
- **Recommendation**: A structured output with the recommendation, its reason, and a suggested
  action, for a given type (workout/nutrition/recovery/hydration/sleep).
- **Plan**: A structured daily or weekly plan (workout, meals, hydration, recovery/sleep, tasks)
  that adapts to user progress.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of AI generation requests include an assembled context object before any
  model call (no un-contextualized requests reach a model).
- **SC-002**: 100% of responses returned to features are structured and validate against the
  request's declared schema (0 free-form responses passed to features).
- **SC-003**: The active model provider can be switched with configuration changes only, in
  under 5 minutes, with no code changes and no feature regressions.
- **SC-004**: Relevant long-term memory is retrieved within 100ms for a typical user memory set.
- **SC-005**: For two materially different user contexts, the same recommendation type produces
  different, context-referencing results in at least 95% of sampled cases (not boilerplate).
- **SC-006**: Every AI request emits a telemetry record capturing type, model, latency, and
  outcome (100% coverage).
- **SC-007**: When a model provider is unavailable or returns malformed output, the platform
  returns a typed error (and never leaks raw provider errors) in 100% of such cases.
- **SC-008**: Cold-start users (minimal data) receive successful, non-erroring context,
  recommendations, and plans in 100% of sampled cases.
- **SC-009**: A user data-deletion request removes 100% of that user's stored memory.
- **SC-010**: No user data beyond what a request requires is transmitted to an external model
  (verified by review/inspection of outbound payloads).

## Assumptions

- **Stack is prescribed, not open**: Per the constitution and execution plan, this milestone is
  implemented on the backend (NestJS) with PostgreSQL + pgvector for the Memory Engine, Redis
  for caching where useful, Gemini as the current model behind the Model Router (Ollama/OpenAI/
  Claude/Llama as future providers), and structured (JSON-schema-validated) outputs. These are
  treated as fixed inputs rather than open decisions.
- **Built against data contracts, not live features**: Workouts (M5), Nutrition (M7), and Vision
  (M6) do not exist yet. The Context Engine reads from the documented data contracts
  (`DATABASE_SCHEMA.md`, `API_SPEC.md`) using representative/sample data; when real features
  land, only data wiring changes, not the platform architecture.
- **No UI in scope**: This milestone delivers infrastructure and internal contracts only. The AI
  chat, dashboard widgets, and other AI-facing UI arrive in later milestones (M4, M8) and will
  consume this platform.
- **Vision form-analysis** produces scores/errors (`AI_FORM_ANALYSIS_SPEC.md`) that the Context
  Engine treats as an input signal (form scores); the vision pipeline itself is Milestone 6.
- **Authentication/user identity** exists as a skeleton from Milestone 1 and is completed in
  Milestone 3; this milestone assumes a resolvable user identifier for context assembly.
- **Privacy posture**: sensitive health data is minimized before leaving the platform boundary;
  raw video is never involved (only derived signals), consistent with the form-analysis spec.
- **Testing scope** covers the engines' behavior and the mediation contract (context presence,
  schema validation, model-swap, memory retrieval, graceful degradation); comprehensive
  feature/E2E tests arrive with the features that consume the platform.

## Dependencies

- **Coachak Constitution** (`.specify/memory/constitution.md`) — especially Principle III
  (AI-Platform Mediation), which this milestone operationalizes.
- **Execution Plan** (`COACHAK_WEB_EXECUTION_PLAN.md`) — Milestone 2 scope, AI philosophy, and
  architecture diagram.
- **Data contracts** — `DATABASE_SCHEMA.md` (including `ai_memory` with vector embeddings and
  `ai_conversations`) and `API_SPEC.md` (`/ai/*` endpoints) that the platform will serve.
- **AI Form Analysis Spec** (`AI_FORM_ANALYSIS_SPEC.md`) — source of the form-score signals used
  as context input.
- **Design System Summary** (`DESIGN_SYSTEM_SUMMARY.md`) — relevant later when features render
  AI output (e.g., AI elements use the Cyan/AI-gradient treatment); no UI is produced here.
- Milestone 1 foundation (backend/service scaffolding and user identity skeleton).

## Out of Scope

- Any user-facing UI: AI chat, dashboard AI widgets, camera/vision screens (Milestones 4, 6, 8).
- The Vision/form-analysis pipeline itself (Milestone 6) — only its derived signals are consumed.
- Real workout/nutrition feature implementations (Milestones 5, 7) — consumed via data contracts.
- Training a proprietary Coachak model (a long-term goal in the form-analysis spec).
- Production deployment, scaling, and launch hardening (Milestone 11).
