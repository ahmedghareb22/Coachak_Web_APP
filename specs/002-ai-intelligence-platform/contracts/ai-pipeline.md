# Contract: AI Pipeline (Orchestration)

**Feature**: `002-ai-intelligence-platform`

The single mediated entry point every AI capability MUST use. Enforces Constitution Principle
III: `Context → Memory → Prompt → Model Router → structured JSON`. Direct model access from any
feature is prohibited (FR-023).

Owner: `api/src/ai/pipeline/ai-pipeline.service.ts`. Consumers: Recommendation Engine, Planner
Engine, and (later) the AI coach chat (M8) and dashboard widgets (M4).

---

## Public interface

```ts
interface AiGenerateInput<T> {
  userId: string;                 // resolved caller identity (required)
  requestType: string;            // template key, e.g. 'recommendation.workout'
  situation?: string;             // free-text situation used for memory relevance + user prompt
  params?: Record<string, unknown>; // request-specific inputs (e.g., planDate)
  schema: ZodType<T>;             // declared output contract (single source of truth)
}

interface AiGenerateResult<T> {
  data: T;                        // Zod-validated payload
  provider: string;               // 'gemini' | 'stub' | ...
  model: string;
  promptVersion: string;
  outcome: 'success' | 'repaired';
  latencyMs: number;
  usage?: { inputTokens?: number; outputTokens?: number; estimatedCost?: number };
}

interface AiPipeline {
  generate<T>(input: AiGenerateInput<T>): Promise<AiGenerateResult<T>>; // throws AiError
}
```

---

## Ordered flow (MUST be followed for every request)

1. **Resolve identity** — `userId` is required. If absent → `AiError('MISSING_USER_CONTEXT')`.
2. **Retrieve memory** — Memory Engine returns top-k relevant `MemoryItem[]` for
   `situation` (embedding NN, <100ms; empty allowed).
3. **Assemble context** — Context Engine builds the full Context Object (all categories present;
   cold-start → known-empty) including the retrieved memory. Uses Redis cache when warm.
   - If context assembly fails entirely → `AiError('CONTEXT_ASSEMBLY_FAILED')`. The pipeline
     MUST NOT proceed to a model without a Context Object (FR-004).
4. **Build prompt** — Prompt Builder maps `(contextObject, requestType, params)` →
   `{ systemPrompt, userPrompt, schema, version }`. Prompt text originates only here (FR-006).
5. **Generate (Model Router)** — dispatch to the configured provider's `generateStructured`.
   - Validate response against `schema`. On failure, perform **one** bounded repair (re-prompt
     with the validation error). Still invalid → `AiError('OUTPUT_VALIDATION_FAILED')`.
   - Provider unavailable/timeout/rate-limited → typed `AiError('MODEL_UNAVAILABLE' | 'MODEL_TIMEOUT' | 'MODEL_RATE_LIMITED')`; raw provider errors MUST NOT leak (FR-011).
6. **Record telemetry** — write one `ai_request_logs` row (type, provider, model, promptVersion,
   latency, outcome, tokens/cost, error_code) — metadata only, no raw content (FR-024/FR-025).
7. **Return** — resolve with `AiGenerateResult<T>` containing only schema-valid `data` (FR-012).

Telemetry (step 6) MUST run on both success and error paths.

---

## Guarantees (map to success criteria)

| Guarantee | Requirement |
|-----------|-------------|
| No model call without an assembled Context Object | FR-004 / SC-001 |
| Only schema-validated JSON returned to callers | FR-010, FR-012 / SC-002 |
| Provider selectable by config only | FR-008, FR-009 / SC-003 |
| Memory retrieval < 100ms | FR-014 / SC-004 |
| Every request emits a telemetry row | FR-024 / SC-006 |
| Provider failure / bad output → typed error, no leak | FR-011 / SC-007 |
| Cold-start users succeed | FR-027 / SC-008 |
| Only request-necessary data sent to external model | FR-025 / SC-010 |

---

## Error type

```ts
type AiErrorCode =
  | 'MISSING_USER_CONTEXT'
  | 'CONTEXT_ASSEMBLY_FAILED'
  | 'PROMPT_BUILD_FAILED'
  | 'OUTPUT_VALIDATION_FAILED'
  | 'MODEL_UNAVAILABLE'
  | 'MODEL_TIMEOUT'
  | 'MODEL_RATE_LIMITED'
  | 'UNKNOWN_AI_ERROR';

class AiError extends Error {
  code: AiErrorCode;
  requestType?: string;
  // NEVER includes raw provider payloads or sensitive user content
}
```

A NestJS exception filter maps `AiError` to a safe HTTP envelope for the thin verification
endpoints (see `ai-endpoints.md`), reusing the `{ error: { code, message, ... } }` shape from
Milestone 1's `contracts/api-client.md`.
