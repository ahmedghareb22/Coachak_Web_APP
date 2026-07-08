# Phase 0 Research: AI Intelligence Platform (Milestone 2)

**Feature**: `002-ai-intelligence-platform` | **Date**: 2026-07-04

This document records the technical decisions for Milestone 2 and the rationale behind each,
resolving ambiguities before design. The approved stack (Constitution §Technology & Platform
Constraints) is a fixed input; these decisions are about *how* to apply it, not *whether*.

---

## D1. Backend framework & package layout

**Decision**: Introduce a new NestJS 11 package at `api/` (sibling of `web/`), TypeScript
strict, Node 20 LTS. All AI code lives in a feature-first `ai` module.

**Rationale**: The constitution mandates a NestJS API gateway. Milestone 1 built only the
frontend; the intelligence platform is inherently backend (secrets, DB, pgvector, model calls)
and must never run in the browser. A cohesive `ai` module keeps the pipeline and its six
engines together and independently testable, and gives later feature modules one thing to
depend on (`AiPipelineService`).

**Alternatives considered**: Putting AI logic in Next.js route handlers (rejected — leaks model
keys/prompts toward the frontend, violates AI-Platform Mediation and separation of concerns);
a standalone microservice (rejected as premature — a Nest module is enough now and can be
extracted later without changing its public contract).

---

## D2. Database access & pgvector integration

**Decision**: Prisma as the primary ORM for relational reads/writes; **raw parameterized SQL**
(`$queryRaw`) for the vector similarity search in the Memory Engine, backed by a `pgvector`
**HNSW** index on `ai_memory.embedding`.

**Rationale**: Prisma gives type-safe access to the many read tables in `DATABASE_SCHEMA.md`.
Prisma does not model `vector` columns natively, so similarity search is expressed as raw SQL
(`ORDER BY embedding <=> $1 LIMIT k`) — the standard, well-supported pattern. HNSW is chosen
over IVFFlat for better recall/latency at small-to-medium scale with no training step, which
directly supports the <100ms retrieval budget (Constitution VI / SC-004).

**Alternatives considered**: Drizzle ORM (first-class `vector` + `cosineDistance`; rejected only
to stay with the more widely-known Prisma DX — the raw-SQL seam is small and isolated in the
Memory repository); TypeORM (viable but weaker type-safety ergonomics); IVFFlat index (needs
`ANALYZE`/training and lists tuning, worse cold-start recall than HNSW at this scale).

---

## D3. Embeddings (768-dim to match schema)

**Decision**: Generate embeddings via Gemini `text-embedding-004` (768 dimensions), exposed as
an `embed()` capability on the Model Router. The `StubModelProvider` produces a **deterministic
768-dim embedding** (seeded hash) for tests/offline/cold-start.

**Rationale**: `DATABASE_SCHEMA.md` fixes `ai_memory.embedding VECTOR(768)`, which matches
`text-embedding-004`'s 768-dim output exactly — no schema change needed. Routing embeddings
through the same provider abstraction keeps "model swap = config only" true for embeddings as
well as generation. A deterministic stub keeps memory-store/retrieve tests network-free and
reproducible.

**Alternatives considered**: OpenAI `text-embedding-3-small` (1536-dim — would break the schema
or require truncation; rejected); local sentence-transformers (adds a Python/runtime dependency
not in the approved stack; deferred to a future provider).

---

## D4. Structured output (JSON) strategy

**Decision**: **Zod schemas are the single source of truth** for every AI output. For
generation, convert the Zod schema to JSON Schema via `zod-to-json-schema` and pass it to the
model's structured-output mode (`responseMimeType: application/json` + `responseSchema` for
Gemini). On return, parse and **validate with Zod**. On validation failure, perform **one
bounded repair** (re-prompt with the validation error appended); if it still fails, throw a
typed `AiError` — never return unvalidated data.

**Rationale**: Satisfies FR-005/FR-010/FR-012 and SC-002 (100% schema-validated output). Zod as
the source of truth means the same schema types the TypeScript return value, drives the model
constraint, and gates the response — no drift. Bounded repair improves robustness without
unbounded ret/cost loops.

**Alternatives considered**: Prompt-only "please return JSON" without a schema (rejected —
unreliable); function/tool-calling (viable but heavier than needed for one structured
response); unbounded retry until valid (rejected — cost and latency risk).

---

## D5. Model Router abstraction & provider selection

**Decision**: Define a `ModelProvider` interface (`generateStructured<T>(prompt, schema)` and
`embed(text)`). Implement `GeminiProvider` (live) and `StubModelProvider` (deterministic).
Select the active provider via env/config (`AI_MODEL_PROVIDER=gemini|stub`) resolved in
`ai.config.ts`. Ollama/OpenAI/Claude/Llama are **not** implemented now; the interface reserves
their seam.

**Rationale**: This is the mechanism that makes FR-008/FR-009 and SC-003 ("swap in <5 min,
config only, no code change") structurally true. The Stub provider is also what makes the whole
pipeline testable in CI and functional for cold-start users when a live key is absent.

**Alternatives considered**: Hardcoding the Gemini SDK in each engine (rejected — the exact
anti-pattern the milestone exists to prevent); a config file listing prompt strings (rejected —
prompts belong in the typed Prompt Builder, not raw config).

---

## D6. Prompt Builder & template management

**Decision**: A typed, versioned **template registry** in `ai/prompt/templates/`. Each request
type (e.g., `recommendation.workout`, `plan.daily`) maps to a builder that takes the Context
Object and returns `{ systemPrompt, userPrompt, schema, version }`. All prompt text lives here;
nothing is read from the frontend or from free config.

**Rationale**: Fulfills FR-006/FR-007 and the constitution's "Prompt Builder owns all prompts."
Versioning lets prompts evolve without touching feature code and lets telemetry record which
prompt version produced a response.

**Alternatives considered**: Prompts stored in the DB/CMS (over-engineered for this milestone;
can be layered on later behind the same registry interface); inline prompt strings at call
sites (rejected — scatters and duplicates prompt logic).

---

## D7. Context Engine data sourcing (features not built yet)

**Decision**: The Context Engine reads through **source repository interfaces** (profile,
workouts, nutrition, recovery, habits, form scores, memory) implemented against the tables in
`DATABASE_SCHEMA.md`, populated by a **seed dataset** of representative users/history. Missing
categories are returned as explicit **known-empty** structures. Context assembly is cached in
Redis with a short TTL, invalidated on memory writes for that user.

**Rationale**: Workouts (M5), Vision (M6), and Nutrition (M7) don't exist yet, but their data
shapes are fixed by the contracts. Coding against repository interfaces means that when the real
features land, only the repository implementations change — not the Context Engine or pipeline
(FR-003/FR-027). Explicit known-empty handling delivers the cold-start guarantee (SC-008).

**Alternatives considered**: Waiting for the feature milestones (rejected — would block the AI
platform the roadmap sequences first); mocking inside the engine (rejected — repositories give
a clean, swappable seam and realistic integration tests via seed data).

---

## D8. Long-term memory: retrieval & lifecycle

**Decision**: Memory Engine stores a `summary` + 768-dim embedding per durable fact
(`ai_memory`). Retrieval = top-k cosine nearest neighbors for the current situation embedding,
optionally filtered by `user_id`, served under 100ms via HNSW + a Redis hot-set cache. Full
per-user deletion is supported (SC-009). Relevant memories are injected into the Context Object.

**Rationale**: Directly implements US3 / FR-013–FR-016 and the <100ms budget. Cosine distance is
the standard similarity for normalized text embeddings. Per-user deletion supports the privacy
requirement.

**Alternatives considered**: Keyword/full-text memory (rejected — misses semantic relevance);
keeping full conversation history as "memory" (rejected — `ai_conversations` is transcript;
`ai_memory` is distilled durable facts, a cleaner separation).

---

## D9. Telemetry, observability & data minimization

**Decision**: Add a milestone-introduced table `ai_request_logs` capturing request type, model
provider/name, prompt version, latency, outcome (success/repair/error), and token/cost
indicators — **excluding** raw sensitive content. Use `pino` structured logging with field
**redaction**, and send only request-necessary user fields to any external model.

**Rationale**: Fulfills FR-024/FR-025 and SC-006/SC-010. A dedicated telemetry table enables cost
and latency analysis without polluting domain tables; redaction + payload minimization enforces
the privacy posture (no raw video, minimal PII to the model).

**Alternatives considered**: Logging full prompts/responses (rejected — privacy + storage cost);
relying only on the external provider's dashboards (rejected — not portable across providers,
violates the model-agnostic principle).

---

## D10. Locale-aware generation (Arabic-First)

**Decision**: The Context Object carries the user's `languagePreference` (`ar` default / `en`).
Prompt templates instruct the model to produce **content in that language**, and output schemas
keep language-neutral field *keys* with localized field *values*.

**Rationale**: Honors Constitution Principle II even though there's no UI: the platform must be
able to speak Arabic first. Keeping schema keys stable (English identifiers) while values are
localized lets downstream UI render either language without schema branching.

**Alternatives considered**: English-only generation with client-side translation (rejected —
loses nuance/tone, contradicts Arabic-First); per-language schemas (rejected — unnecessary
duplication).

---

## D11. Testing strategy

**Decision**: Jest for unit + integration (NestJS default). Unit tests use `StubModelProvider`
for deterministic pipeline/engine behavior. Integration tests run against Postgres+pgvector and
Redis (docker-compose) and assert: full pipeline flow, memory retrieval <100ms, provider swap
(stub↔configured) with no code change, schema validation + bounded repair, and cold-start
success. A live-Gemini **contract test** is env-gated and skipped in CI by default.

**Rationale**: Aligns with the NestJS ecosystem and the constitution's quality gates. The Stub
provider makes 100% of pipeline behavior testable without network flakiness or cost; the gated
contract test still verifies the real provider periodically.

**Alternatives considered**: Vitest (used in `web/`, but Jest is the NestJS default and better
integrated with Nest testing utilities); mocking the HTTP layer of the Gemini SDK per test
(rejected — the provider abstraction already gives one clean mock point).

---

## Resolved unknowns

- **768-dim embeddings** ↔ Gemini `text-embedding-004` (matches schema) — resolved (D3).
- **pgvector index type** ↔ HNSW for <100ms retrieval — resolved (D2/D8).
- **Model portability** ↔ `ModelProvider` interface + config selection — resolved (D5).
- **No live data for context** ↔ repository interfaces + seed data + known-empty — resolved (D7).
- **Privacy of health data to external model** ↔ payload minimization + redaction, no raw
  video — resolved (D9).
- **Arabic-first with no UI** ↔ locale-aware prompts, localized values / stable keys — resolved
  (D10).

No `NEEDS CLARIFICATION` items remain.
