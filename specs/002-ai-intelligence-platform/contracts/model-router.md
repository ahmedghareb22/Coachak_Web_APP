# Contract: Model Router & Providers

**Feature**: `002-ai-intelligence-platform`

The abstraction that makes "swap the model by configuration only" structurally true
(FR-008/FR-009 / SC-003). Every generation and every embedding in the platform goes through it;
no engine imports a model SDK directly.

Owner: `api/src/ai/model-router/`. Providers live in `api/src/ai/model-router/providers/`.

---

## Provider interface

```ts
interface StructuredRequest<T> {
  systemPrompt: string;
  userPrompt: string;
  schema: ZodType<T>;            // validated by the pipeline; provider receives derived JSON Schema
  jsonSchema: JsonSchema;        // from zod-to-json-schema
  generation?: { temperature?: number; maxOutputTokens?: number; timeoutMs?: number };
}

interface StructuredResponse {
  raw: unknown;                  // parsed JSON (pre-Zod-validation)
  usage?: { inputTokens?: number; outputTokens?: number; estimatedCost?: number };
  model: string;
}

interface ModelProvider {
  readonly name: string;         // 'gemini' | 'stub' | ...
  generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
  embed(text: string): Promise<number[]>;  // 768-dim
}
```

### ModelRouter

```ts
interface ModelRouter {
  readonly active: ModelProvider;        // resolved from config at startup
  generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
  embed(text: string): Promise<number[]>;
}
```

The router simply delegates to the active provider; the pipeline (not the router) performs Zod
validation and bounded repair, so validation behavior is identical across providers.

---

## Providers in this milestone

### GeminiProvider (live)

- Uses `@google/generative-ai`.
- `generateStructured`: sets `responseMimeType: 'application/json'` and `responseSchema`
  (derived JSON Schema); returns parsed JSON + token usage.
- `embed`: `text-embedding-004` → 768-dim vector (matches `ai_memory.embedding`).
- Maps transport errors → the pipeline's typed `AiError` codes (unavailable/timeout/rate-limit);
  never rethrows raw SDK errors.

### StubModelProvider (deterministic; tests / offline / cold-start)

- `generateStructured`: produces a schema-shaped object deterministically from the request
  (enables assertions without network/cost). Never calls out.
- `embed`: deterministic 768-dim vector from a seeded hash of the input text.
- Selected when `AI_MODEL_PROVIDER=stub` or when no live key is configured in non-prod.

### Reserved (not implemented now)

`ollama`, `openai`, `claude`, `llama` — the interface reserves the seam. Adding one = new file
in `providers/` + a config value, with **no** change to engines or the pipeline.

---

## Configuration (swap = config only)

```env
AI_MODEL_PROVIDER=gemini        # gemini | stub
AI_MODEL_NAME=gemini-2.x        # active generation model
AI_EMBEDDING_MODEL=text-embedding-004
GEMINI_API_KEY=...              # backend-only secret
AI_GEN_TEMPERATURE=0.4
AI_GEN_MAX_OUTPUT_TOKENS=2048
AI_MODEL_TIMEOUT_MS=15000
AI_REPAIR_ATTEMPTS=1            # bounded repair
```

**Rules**:

- Changing `AI_MODEL_PROVIDER` / `AI_MODEL_NAME` MUST require config only — no code change
  (verified by the provider-swap integration test; target < 5 min, SC-003).
- Secrets are backend-only and MUST never be exposed to the `web/` client.
- Timeouts, rate-limit handling, and a single bounded repair are provider-agnostic (enforced by
  the pipeline).
