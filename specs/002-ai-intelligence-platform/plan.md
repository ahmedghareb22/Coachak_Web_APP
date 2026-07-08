# Implementation Plan: AI Intelligence Platform (Milestone 2)

**Branch**: `002-ai-intelligence-platform` | **Date**: 2026-07-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-ai-intelligence-platform/spec.md`

## Summary

Build the **backend intelligence layer** that every future AI feature in Coachak must flow
through — before any AI UI exists. This milestone introduces the NestJS backend (`api/`) and,
inside it, a single mediated AI pipeline that operationalizes Constitution Principle III:

`request → Context Engine → Memory Engine → Prompt Builder → Model Router → Model → schema-validated JSON`

No feature may ever call a model directly. Every intelligent response is (1) enriched with a
complete user Context Object, (2) grounded in long-term Memory retrieved via pgvector in
<100ms, (3) produced from centrally-owned prompt templates, (4) generated through a Model
Router that makes the model swappable by configuration only, and (5) validated against a Zod
schema before it leaves the platform. On top of the pipeline sit the Recommendation Engine
and Planner Engine.

Because the data-producing milestones come later (Workouts M5, Vision M6, Nutrition M7), the
Context Engine reads through repository interfaces backed by the documented data contracts
(`DATABASE_SCHEMA.md`, `API_SPEC.md`) with seeded/sample data. A deterministic **Stub model
provider** sits behind the Model Router so the entire pipeline is testable offline, in CI, and
for cold-start users, with Gemini as the live provider selected by configuration.

Technical approach: NestJS 11 (TypeScript strict) with a feature-first `ai` module split into
`context`, `memory`, `prompt`, `model-router`, `recommendation`, `planner`, and an
orchestrating `pipeline`. Zod is the single source of truth for output schemas (converted to
JSON Schema for the model's structured-output mode and re-validated on return, with one bounded
repair attempt). PostgreSQL + pgvector (HNSW index) backs the Memory Engine; Redis caches the
assembled context and hot memory. Every request emits a telemetry record. Gemini
`text-embedding-004` (768-dim, matching `ai_memory.embedding VECTOR(768)`) provides embeddings,
with a deterministic embedding fallback in the Stub provider.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS

**Primary Dependencies**: NestJS 11 (`@nestjs/common`, `@nestjs/config`), Zod +
`zod-to-json-schema` (boundary validation + structured-output schemas), Prisma (PostgreSQL
access; raw SQL for vector similarity), `@google/generative-ai` (Gemini generation +
embeddings, behind the Model Router), `ioredis` (Redis caching), `pino` / `nestjs-pino`
(structured logging + telemetry). Provider SDKs for Ollama/OpenAI/Claude are **not** added now
— the Model Router interface reserves the seam.

**Storage**: PostgreSQL 16 + `pgvector` extension. This milestone uses the AI-relevant tables
from `DATABASE_SCHEMA.md` (`users`, `workouts`, `workout_sets`, `nutrition_logs`,
`recovery_scores`, `form_analysis_sessions`, `form_analysis_errors`, `habits`,
`ai_conversations`, `ai_memory`) as read sources, owns `ai_memory` for writes, and **adds**
one milestone-introduced table `ai_request_logs` (telemetry). Redis for context/memory caching.

**Testing**: Jest (NestJS default) for unit + integration. Deterministic `StubModelProvider`
makes pipeline tests network-free. Integration tests run against Postgres+pgvector and Redis
via docker-compose. A live-Gemini contract test is gated behind an env flag (skipped in CI by
default).

**Target Platform**: Linux server (containerized). Internal service consumed by the NestJS API
gateway and, later, by feature milestones (M4 dashboard widgets, M8 AI coach chat).

**Project Type**: Web application — backend track. Introduces `api/` (NestJS) alongside the
existing `web/` (Next.js) from Milestone 1. No frontend/UI work in this milestone.

**Performance Goals**: Memory retrieval < 100ms (Constitution VI) for a typical user memory
set (HNSW index + Redis hot cache); full pipeline p95 dominated by model latency and reported
in telemetry; context assembly (excluding model call) < 150ms with cache warm.

**Constraints**: AI-Platform Mediation is mandatory — no direct model calls, no hardcoded
prompts outside the Prompt Builder, structured JSON only out of the platform. Model swap by
configuration only. Data minimization: only request-necessary user data is sent to any external
model; no raw video ever (only derived form signals). Locale-aware: generated content honors the
user's Arabic/English preference. Graceful degradation on missing data and provider failure.

**Scale/Scope**: One NestJS backend package; one `ai` module with 6 engines + orchestrating
pipeline; ~10 read source tables + `ai_memory` writes + 1 new telemetry table; 2 model
providers wired (Gemini + Stub) with the interface open for 4 more; ~5 output schemas
(context, recommendation×5 types, daily plan, weekly plan); thin verification HTTP endpoints for
recommendations and daily/weekly plan. Sized to power all later AI features without
architectural change.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on the Coachak Constitution v1.0.0 (`.specify/memory/constitution.md`):

- [x] **Design System Fidelity**: No UI is produced in this milestone, so no tokens/components
  are rendered. The platform is designed to emit structured data that later AI surfaces will
  render with the reserved AI gradient. **PASS (N/A — no UI)**
- [x] **Arabic-First i18n**: No user-facing UI strings here. Generated AI *content* is
  locale-aware: the Context Object carries the user's language preference and the Prompt Builder
  instructs the model to produce content in Arabic or English accordingly, so downstream UI can
  render either. No hardcoded user-facing copy in the platform. **PASS**
- [x] **AI-Platform Mediation**: This milestone **is** the mediation pipeline (Context → Memory
  → Prompt → Model Router → structured JSON). Prompts are centralized in the Prompt Builder;
  every request is contextualized; responses are Zod-validated; models swap by config. **PASS
  (directly fulfills Principle III)**
- [x] **Component-Driven**: Backend analogue — reusable engines/services with single
  responsibilities, no business logic leaking across boundaries; the pipeline composes engines
  rather than duplicating logic. Loading/empty/error UI states are N/A (no UI); their backend
  equivalents (cold-start, known-empty categories, typed errors) are specified. **PASS**
- [x] **Accessibility**: No UI. N/A this milestone; AI output structure is designed to support
  accessible rendering later (e.g., text + reason fields, no color-only meaning). **PASS (N/A)**
- [x] **Performance Budgets**: Memory retrieval < 100ms enforced via pgvector HNSW index + Redis
  and asserted in integration tests; model latency reported via telemetry; caching declared.
  60 FPS / camera / initial-load budgets are N/A (no UI). **PASS**
- [x] **Quality Gates**: Spec precedes this plan; TypeScript strict, ESLint/Prettier, Jest
  unit+integration planned; approved stack used (NestJS, PostgreSQL + pgvector, Redis, Gemini
  behind Model Router, Zod validation). CI extends to the `api/` package. **PASS**

**Result**: All gates pass. UI-specific principles are legitimately N/A for a headless
backend milestone; no deviations require Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/002-ai-intelligence-platform/
├── plan.md              # This file (/speckit.plan output)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (decisions & rationale)
├── data-model.md        # Phase 1 output (entities, DB additions, Zod schemas)
├── quickstart.md        # Phase 1 output (setup + validation scenarios)
├── contracts/           # Phase 1 output (platform-facing contracts)
│   ├── ai-pipeline.md        # Orchestration contract: context→memory→prompt→router→validate
│   ├── model-router.md       # ModelProvider interface + provider config + swap rules
│   ├── output-schemas.md     # Zod/JSON output schemas (context, recommendation, plans)
│   └── ai-endpoints.md       # Thin HTTP verification endpoints (/api/v1/ai/*)
└── checklists/
    └── requirements.md  # Spec quality checklist (from /speckit.specify)
```

### Source Code (repository root)

Milestone 2 introduces the backend package `api/` (NestJS), a sibling of `web/`. All AI
platform code lives in a feature-first `ai` module.

```text
api/
├── src/
│   ├── main.ts                       # Nest bootstrap (global pipes, pino logger)
│   ├── app.module.ts                 # root module wiring config, db, redis, ai
│   ├── config/
│   │   ├── env.ts                    # Zod-validated env (DB, Redis, model provider, keys)
│   │   └── ai.config.ts             # active provider + model params (swap = config only)
│   ├── common/
│   │   ├── errors/                   # typed AppError / AiError hierarchy + filter
│   │   ├── structured-output/        # zod→jsonSchema, parse+validate+bounded-repair
│   │   ├── telemetry/                # ai_request_logs writer + timing interceptor
│   │   └── logging/                  # pino config, redaction (data minimization)
│   ├── database/
│   │   ├── prisma/                   # schema.prisma, migrations (pgvector, ai_request_logs)
│   │   ├── prisma.service.ts
│   │   └── seed/                     # sample users + history for context (features not built)
│   ├── redis/
│   │   └── redis.service.ts          # ioredis client + cache helpers
│   └── ai/
│       ├── ai.module.ts
│       ├── pipeline/                 # AiPipelineService: orchestrates the full flow (FR-023)
│       ├── context/                  # ContextEngine + source repositories (US1)
│       │   └── sources/              # profile, workouts, nutrition, recovery, habits, form
│       ├── memory/                   # MemoryEngine: store/retrieve, pgvector search (US3)
│       ├── prompt/                   # PromptBuilder + versioned template registry (US2)
│       │   └── templates/            # system/user/schema per request type (no frontend prompts)
│       ├── model-router/             # ModelRouter + providers (US2)
│       │   └── providers/            # gemini.provider.ts, stub.provider.ts (+ interface)
│       ├── recommendation/           # RecommendationEngine (US4)
│       ├── planner/                  # PlannerEngine: daily/weekly (US5)
│       ├── schemas/                  # Zod output schemas (single source of truth)
│       └── ai.controller.ts          # thin verification endpoints (/ai/recommendations, /ai/daily-plan, /ai/weekly-plan)
├── test/
│   ├── unit/                         # engine/service unit tests (StubModelProvider)
│   ├── integration/                  # pipeline + pgvector <100ms + swap tests (docker Postgres/Redis)
│   └── contract/                     # live-Gemini contract test (env-gated, skipped in CI)
├── docker-compose.yml                # postgres+pgvector, redis for local/integration
├── .env.example
├── nest-cli.json
├── tsconfig.json
├── package.json
└── README.md

.github/
└── workflows/
    └── ci.yml                        # extended: also lint/typecheck/test the api/ package
```

**Structure Decision**: Web application, backend track. Milestone 1 delivered `web/`
(frontend); Milestone 2 delivers `api/` (NestJS backend) in the same repository — the two-track
"Option 2" split the plan template describes, now realizing the backend half. The AI platform is
a single feature-first `ai` module so that the whole mediated pipeline (and its engines) is
cohesive and independently testable, and so later feature modules (workouts, nutrition, coach
chat) consume it through the `AiPipelineService` contract rather than importing model SDKs
directly. The Model Router's `providers/` folder isolates every model SDK behind one interface,
making "swap by configuration only" (FR-009 / SC-003) structural rather than aspirational.

## Complexity Tracking

> No constitutional deviations. UI-oriented principles are N/A for a headless backend
> milestone; all applicable gates pass with the approved stack (NestJS, PostgreSQL + pgvector,
> Redis, Gemini behind the Model Router, Zod). No extra projects or abstractions beyond the
> mandated pipeline are introduced.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| (none)    | —          | —                                    |
