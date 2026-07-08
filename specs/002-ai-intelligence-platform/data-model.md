# Phase 1 Data Model: AI Intelligence Platform (Milestone 2)

**Feature**: `002-ai-intelligence-platform` | **Date**: 2026-07-04

This describes the data the AI platform reads, writes, and produces. It distinguishes:

- **Persisted (read sources)** — existing tables from `DATABASE_SCHEMA.md` the Context Engine
  reads. Owned by future feature milestones; consumed here via repository interfaces + seed data.
- **Persisted (owned/added)** — tables this milestone writes: `ai_memory` (writes) and the new
  `ai_request_logs` (telemetry).
- **Transient (runtime)** — objects built per request (Context Object, Prompt, generation
  result). Not necessarily persisted.
- **Output schemas** — Zod-validated structures returned to callers (see
  `contracts/output-schemas.md`).

All field *keys* are language-neutral (English identifiers); localized text *values* follow the
user's language preference (Arabic default, per Constitution II / research D10).

---

## 1. Persisted — read sources (from `DATABASE_SCHEMA.md`)

The Context Engine reads these via repository interfaces. No schema changes; shown for the
fields the platform actually consumes.

| Table | Fields consumed | Used for |
|-------|-----------------|----------|
| `users` | `id, full_name, age, gender, height_cm, weight_kg, goal, activity_level` | Profile + goals |
| `workouts` | `id, user_id, workout_name, duration_minutes, calories_burned, created_at` | Workout history, streak, progress |
| `workout_sets` | `workout_id, exercise_id, reps, weight, set_order` | Training volume/progression signals |
| `nutrition_logs` | `user_id, food_name, calories, protein, carbs, fat, meal_type, created_at` | Nutrition history |
| `recovery_scores` | `user_id, score, reason (jsonb), created_at` | Recovery signal |
| `form_analysis_sessions` | `user_id, exercise_type, score, rep_count, created_at` | Form scores |
| `form_analysis_errors` | `session_id, error_code, severity, detected_at` | Recurring form issues |
| `habits` | `user_id, habit_type, target_value, current_value, date` | Sleep/hydration/steps habits |
| `ai_conversations` | `user_id, role, message, created_at` | Recent dialogue context (when chat exists) |

**Cold-start rule**: any of these returning no rows yields an explicit **known-empty** category
in the Context Object (never omitted, never an error) — supports SC-008.

---

## 2. Persisted — owned by this milestone

### 2.1 `ai_memory` (writes; schema already defined)

```sql
-- from DATABASE_SCHEMA.md (unchanged); this milestone owns writes/retrieval
CREATE TABLE ai_memory (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  summary TEXT,
  embedding VECTOR(768),
  created_at TIMESTAMP
);
```

**Milestone-added index** (retrieval performance, research D2/D8):

```sql
CREATE INDEX idx_ai_memory_embedding_hnsw
ON ai_memory USING hnsw (embedding vector_cosine_ops);
-- existing idx_memory_user(user_id) retained for per-user filtering/deletion
```

| Field | Rules |
|-------|-------|
| `id` | UUID, generated. |
| `user_id` | FK → `users.id`; required. Enables per-user retrieval **and full deletion** (SC-009). |
| `summary` | Distilled durable fact (e.g., "prefers morning workouts", "dislikes tuna"). Localized value; language-neutral concept. |
| `embedding` | 768-dim vector of `summary` (Gemini `text-embedding-004` / deterministic stub). |
| `created_at` | Timestamp; used for recency tie-breaking. |

**Relationships**: many `ai_memory` per `user`. Retrieval = top-k cosine NN filtered by
`user_id`; results injected into the Context Object (`memory` field).

### 2.2 `ai_request_logs` (NEW — telemetry, research D9)

```sql
CREATE TABLE ai_request_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  request_type TEXT,          -- e.g. 'recommendation.workout', 'plan.daily'
  model_provider TEXT,        -- 'gemini' | 'stub' | ...
  model_name TEXT,            -- e.g. 'gemini-2.x'
  prompt_version TEXT,        -- template version that produced the request
  latency_ms INT,
  outcome TEXT,               -- 'success' | 'repaired' | 'error'
  error_code TEXT,            -- typed AiError code when outcome='error'
  input_tokens INT,
  output_tokens INT,
  estimated_cost DECIMAL,
  created_at TIMESTAMP
);

CREATE INDEX idx_ai_request_logs_user ON ai_request_logs(user_id);
CREATE INDEX idx_ai_request_logs_type ON ai_request_logs(request_type);
```

| Field | Rules |
|-------|-------|
| `request_type` | Which pipeline capability ran; matches a Prompt template key. |
| `model_provider` / `model_name` | What actually served the request (portability audit / SC-003). |
| `prompt_version` | Ties an outcome to a prompt template version (research D6). |
| `latency_ms` | End-to-end pipeline latency; basis for perf reporting. |
| `outcome` | `success` (valid first try), `repaired` (valid after 1 bounded repair), `error`. |
| Token/cost | Cost indicators (FR-024); may be null for the stub provider. |

**Privacy rule**: this table MUST NOT store raw prompts, raw model responses, or sensitive
health content — only metadata (FR-025 / SC-010).

---

## 3. Transient — runtime objects

### 3.1 Context Object (US1 output; assembled per request)

Single, typed snapshot passed into the Prompt Builder. Every category is always present;
absence is represented explicitly.

| Field | Type / shape | Notes |
|-------|--------------|-------|
| `userId` | string (UUID) | Resolved caller identity. |
| `languagePreference` | `'ar' \| 'en'` | Default `ar`; drives generation language (D10). |
| `profile` | `{ fullName, age?, gender?, heightCm?, weightKg?, goal?, activityLevel? }` | From `users`. |
| `goals` | `{ primaryGoal?, ... }` | Derived from profile/goal. |
| `workoutHistory` | `{ recent: WorkoutSummary[], known: boolean }` | `known:false` on cold-start. |
| `nutritionHistory` | `{ recent: NutritionSummary[], known: boolean }` | |
| `recovery` | `{ latestScore?, trend?, known: boolean }` | From `recovery_scores`. |
| `streak` | `{ currentDays, known: boolean }` | Derived from `workouts`/`habits`. |
| `progress` | `{ metrics, known: boolean }` | Derived trend signals. |
| `formScores` | `{ recent: FormScoreSummary[], recurringErrors: string[], known: boolean }` | From `form_analysis_*`. |
| `preferences` | `{ ...habit-derived, known: boolean }` | Sleep/hydration/steps from `habits`. |
| `memory` | `MemoryItem[]` | Top-k relevant `ai_memory` items (may be empty). |
| `assembledAt` | ISO timestamp | For cache TTL/debugging. |

**Rules**: assembled by the Context Engine only; the pipeline refuses to build a prompt without
it (FR-004). Cached in Redis (short TTL), invalidated on memory writes for that user.

### 3.2 Built Prompt (Prompt Builder output)

| Field | Type | Notes |
|-------|------|-------|
| `systemPrompt` | string | Role/tone/safety; friendly, motivating, professional (Constitution III). |
| `userPrompt` | string | Context-derived task instruction. |
| `schema` | Zod schema (+ derived JSON Schema) | Declared output contract. |
| `requestType` | string | Template key, e.g. `plan.weekly`. |
| `version` | string | Template version → telemetry. |

**Rule**: prompt text originates only here (FR-006); never from the frontend/feature/free config.

### 3.3 Generation Result (Model Router output, pre-return)

| Field | Type | Notes |
|-------|------|-------|
| `data` | `T` (schema-typed) | Zod-validated payload. |
| `provider` / `model` | string | For telemetry. |
| `outcome` | `'success' \| 'repaired'` | Repair = 1 bounded re-ask (research D4). |
| `usage` | `{ inputTokens?, outputTokens?, estimatedCost? }` | Cost indicators. |

On unrecoverable invalid output or provider failure → typed `AiError` (no partial/unvalidated
data returned; FR-010/FR-011).

---

## 4. Output schemas (returned to callers)

Full Zod definitions live in `contracts/output-schemas.md`. Summary of entities:

| Entity | Key fields | Story |
|--------|-----------|-------|
| **Recommendation** | `type ('workout'\|'nutrition'\|'recovery'\|'hydration'\|'sleep')`, `recommendation`, `reason`, `suggestedAction` | US4 / FR-017–019 |
| **DailyPlan** | `date`, `workout`, `meals[]`, `hydration`, `recovery`, `tasks[]` | US5 / FR-020 |
| **WeeklyPlan** | `weekOf`, `days: DailyPlan[7]`, `focus`, internally consistent | US5 / FR-021 |
| **MemoryItem** | `id`, `summary`, `relevanceScore`, `createdAt` | US3 |
| **ContextObject** | see §3.1 | US1 |

All recommendation/plan text values are localized per `languagePreference`; keys are stable
English identifiers.

---

## 5. Model provider configuration (config, not a DB entity)

| Field | Rules |
|-------|-------|
| `AI_MODEL_PROVIDER` | `gemini \| stub` now; interface reserves `ollama\|openai\|claude\|llama`. |
| `AI_MODEL_NAME` | Generation model id for the active provider. |
| `AI_EMBEDDING_MODEL` | Embedding model id (768-dim; `text-embedding-004` for Gemini). |
| `GEMINI_API_KEY` | Secret; backend-only, never shipped to the client. |
| generation params | temperature, max output tokens, timeout, repair attempts (=1). |

**Rule**: switching the active provider requires changing config only — no engine/pipeline code
change (FR-009 / SC-003).

---

## 6. Entity relationships (summary)

```text
users 1───* workouts ───* workout_sets
users 1───* nutrition_logs
users 1───* recovery_scores
users 1───* form_analysis_sessions ───* form_analysis_errors
users 1───* habits
users 1───* ai_conversations
users 1───* ai_memory          (owned: write + top-k cosine retrieval + full delete)
users 1───* ai_request_logs     (NEW: telemetry, metadata only)

[read sources + ai_memory] → Context Engine → Context Object
Context Object → Prompt Builder → Built Prompt → Model Router → Generation Result
                                                       └─ writes → ai_request_logs
Generation Result → Recommendation | DailyPlan | WeeklyPlan  (schema-validated)
```
