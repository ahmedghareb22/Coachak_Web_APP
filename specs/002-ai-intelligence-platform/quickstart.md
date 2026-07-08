# Quickstart: AI Intelligence Platform (Milestone 2)

**Feature**: `002-ai-intelligence-platform` | **Date**: 2026-07-04

How to set up and validate the AI platform (NestJS `api/` package). This is backend
infrastructure — there is **no UI**. Validation is done via the thin verification endpoints and
the test suite. The platform runs fully offline using the deterministic **Stub** provider.

## Prerequisites

- Node.js 20 LTS, `pnpm` (or `npm`).
- Docker (for PostgreSQL + pgvector and Redis via `docker-compose`).
- Optional for live generation: a `GEMINI_API_KEY`. Not required — the Stub provider runs the
  whole pipeline without any key or network.

## Setup

```bash
# from the repository root
cd api
cp .env.example .env            # defaults to AI_MODEL_PROVIDER=stub

docker compose up -d            # postgres (+pgvector) and redis
pnpm install
pnpm prisma migrate deploy      # applies pgvector, HNSW index, ai_request_logs
pnpm db:seed                    # sample users + workout/nutrition/recovery/form history
pnpm start:dev                  # NestJS on http://localhost:3001 (default)
```

Key env values (see `contracts/model-router.md`):

```env
AI_MODEL_PROVIDER=stub          # switch to 'gemini' to use the live model
AI_MODEL_NAME=gemini-2.x
AI_EMBEDDING_MODEL=text-embedding-004
GEMINI_API_KEY=                 # only needed when provider=gemini
DATABASE_URL=postgresql://...
REDIS_URL=redis://localhost:6379
```

## Validation scenarios

Each scenario maps to a user story and its success criteria. Use a seeded `userId` from the
seed output. (Auth is the M1/M3 skeleton; a resolvable user is assumed.)

### Scenario 1 — Context assembly for every request (US1 / SC-001, SC-008)

```bash
curl -X POST localhost:3001/api/v1/ai/recommendations \
  -H 'content-type: application/json' \
  -d '{ "type": "workout", "situation": "skipped 2 sessions" }'
```

- ✅ Returns `success:true` with a schema-valid recommendation.
- ✅ Server logs show a Context Object was assembled **before** the model call.
- ✅ Repeat with a brand-new seeded user (no history): still succeeds; context categories are
  present with `known:false` (cold-start).
- ✅ Any attempt to generate without a resolvable user → typed `MISSING_USER_CONTEXT` error.

### Scenario 2 — Structured, model-agnostic output (US2 / SC-002, SC-003, SC-007)

- ✅ With `AI_MODEL_PROVIDER=stub`, every endpoint returns JSON validating against its schema
  (`contracts/output-schemas.md`).
- ✅ Set `AI_MODEL_PROVIDER=gemini` (+ key), restart — the **same** requests still work with no
  code change; the response's served `model` differs. (SC-003, target < 5 min.)
- ✅ Force the provider down (invalid key / timeout) → response is a typed error envelope
  (`MODEL_UNAVAILABLE` / `MODEL_TIMEOUT`), never a raw provider error. (SC-007)
- ✅ No free-form text is ever returned — only structured `data`.

### Scenario 3 — Long-term memory < 100ms (US3 / SC-004, SC-009)

```bash
curl -X POST localhost:3001/api/v1/ai/memory \
  -H 'content-type: application/json' -d '{ "summary": "prefers morning workouts" }'

curl "localhost:3001/api/v1/ai/memory?situation=when%20should%20I%20train"
```

- ✅ Stored memory is retrievable; retrieval latency (logged) is < 100ms for a typical set.
- ✅ Relevant memory appears inside the Context Object for subsequent generations.
- ✅ `DELETE /api/v1/ai/memory` removes **all** of the user's memory. (SC-009)

### Scenario 4 — Context-aware recommendations (US4 / SC-005)

- ✅ Request each `type` (`workout|nutrition|recovery|hydration|sleep`) — each returns
  `recommendation`, `reason`, `suggestedAction`.
- ✅ Run the same `type` for two seeded users with different histories → the recommendations and
  their `reason` differ and reference each user's context (not boilerplate).

### Scenario 5 — Adaptive planning (US5)

```bash
curl "localhost:3001/api/v1/ai/daily-plan"
curl "localhost:3001/api/v1/ai/weekly-plan"
```

- ✅ Daily plan covers workout, meals, hydration, recovery, tasks; validates against
  `DailyPlanSchema`.
- ✅ Weekly plan returns 7 internally-consistent days (`WeeklyPlanSchema`).
- ✅ After changing a user's seeded progress, a regenerated plan adapts.

### Scenario 6 — Telemetry & privacy (SC-006, SC-010)

- ✅ Every request above adds one row to `ai_request_logs` (type, provider, model, latency,
  outcome, tokens/cost).
- ✅ Inspect the row and logs: **no** raw prompts, model responses, or sensitive health content
  are stored; only request-necessary user data is sent to an external model.

## Automated checks

```bash
cd api
pnpm typecheck && pnpm lint         # strict TS + ESLint (quality gate)
pnpm test:unit                      # engines/pipeline with StubModelProvider (network-free)
pnpm test:integration               # pipeline + pgvector <100ms + provider-swap (docker DB/Redis)
# live provider contract test (optional, env-gated; skipped in CI):
RUN_LIVE_AI=1 GEMINI_API_KEY=... pnpm test:contract
```

CI (`.github/workflows/ci.yml`) is extended to lint, typecheck, build, and run the `api/`
unit + integration suites, in addition to the existing `web/` checks.

## Definition of done for this milestone

- All six scenarios pass with `AI_MODEL_PROVIDER=stub` (no network needed).
- Provider swap to `gemini` works by config only.
- Memory retrieval < 100ms; every request logged; no sensitive data leaked to logs/telemetry or
  over-sent to the model.
- `pnpm typecheck`, `pnpm lint`, unit + integration tests green; CI passing for `api/`.
