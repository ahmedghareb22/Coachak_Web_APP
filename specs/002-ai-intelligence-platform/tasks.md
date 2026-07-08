---
description: "Task list for AI Intelligence Platform (Milestone 2)"
---

# Tasks: AI Intelligence Platform (Milestone 2)

**Input**: Design documents from `/specs/002-ai-intelligence-platform/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included. The spec's success criteria (SC-002 schema validation, SC-003 provider
swap, SC-004 <100ms memory, SC-005 context-aware differences, SC-007 graceful failure, SC-009
deletion) are only provable with automated tests, and the constitution makes tests a merge
gate. Unit tests use the deterministic Stub provider (no network); integration tests run
against real Postgres+pgvector and Redis via `docker-compose`.

---

## HOW TO USE THIS FILE (read first — written for a fast/low-cost model)

Follow these rules for **every** task. They remove ambiguity so you never have to guess:

1. **Work top to bottom.** Do tasks in ID order (T001, T002, …) unless intentionally
   parallelizing `[P]` tasks. Do not start a phase until the previous phase's **Checkpoint**
   passes.
2. **This milestone is backend-only.** All paths are under `api/` (created in T001) — a
   sibling of the `web/` folder from Milestone 1. A path like `src/ai/pipeline/ai-pipeline.service.ts`
   means `api/src/ai/pipeline/ai-pipeline.service.ts`. **Do not touch `web/`.**
3. **NEVER call a model SDK (Gemini, etc.) from anywhere except `src/ai/model-router/providers/*.ts`.**
   Every other file MUST go through `ModelRouter` / `AiPipelineService`. If you are about to
   `import` `@google/generative-ai` outside `providers/`, STOP — that breaks AI-Platform
   Mediation (constitution Principle III).
4. **NEVER write prompt text outside `src/ai/prompt/templates/`.** No prompt strings in
   controllers, services, or DTOs. The Prompt Builder owns all prompts.
5. **Zod schemas in `src/ai/schemas/` are the single source of truth for output shape.** Copy
   field names/types EXACTLY from `contracts/output-schemas.md` — do not invent or rename
   fields. The same schema instance types the return value, drives the model's JSON Schema, and
   validates the response.
6. **Default to the Stub provider.** `AI_MODEL_PROVIDER=stub` in `.env` requires no API key and
   no network, and is what CI and most tasks run against. Only switch to `gemini` when a task
   explicitly says so or when you have a `GEMINI_API_KEY` and want to smoke-test live.
7. **Never persist or log raw prompts, raw model responses, or sensitive health content.**
   `ai_request_logs` stores metadata only (type, provider, model, latency, outcome, tokens).
   Logger redaction must stay in place — do not remove it to "debug faster."
8. **The `embedding` column on `ai_memory` is a Postgres `vector(768)` type that Prisma cannot
   read/write through its normal client API.** Every read or write that touches `embedding`
   MUST use `prisma.$queryRaw` / `prisma.$executeRaw` with parameterized SQL, never
   `prisma.aiMemory.create(...)` for that column. Tasks below tell you exactly where.
9. **After each task**, run the "Done check" listed in the task. After each phase, run:
   `cd api && npm run typecheck && npm run lint` (these scripts exist after T004/T005).
10. **Package manager is `npm`** (this environment does not have `pnpm` installed). If your
    environment does have `pnpm`, you may substitute it, but all commands below use `npm`/`npx`.
    Do not invent dependency versions — always install latest with `npm install <pkg>` and let
    the lockfile pin them.
11. **When a task says "see `contracts/X.md`"**, open that file and copy the exact shape from
    it. The contracts are the source of truth for the pipeline flow, provider interface, output
    schemas, and endpoint behavior.
12. **Do not implement UI, auth, real workouts/nutrition features, or the vision pipeline.**
    This milestone is AI infrastructure only, read through repository interfaces against
    seeded/sample data (features that produce real data arrive in later milestones).

**Format of each task**: `- [ ] [ID] [P?] [Story?] Description` — `[P]` = safe to run in
parallel (different file, no unfinished dependency).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the NestJS backend project and install everything. No AI behavior yet.

- [ ] T001 Create the NestJS 11 app in `api/` (sibling of `web/`, at the repo root). Run from
  repo root: `npx @nestjs/cli@latest new api --package-manager npm --skip-git --language TS`.
  Accept defaults for any remaining prompts. **Done check**: `api/package.json`, `api/src/main.ts`,
  `api/src/app.module.ts` exist.

- [ ] T002 Install runtime dependencies. Run in `api/`:
  `npm install @nestjs/config @prisma/client zod zod-to-json-schema @google/generative-ai ioredis nestjs-pino pino-http pino-pretty class-validator class-transformer uuid`.
  **Done check**: all packages appear in `api/package.json` dependencies.

- [ ] T003 Install dev dependencies. Run in `api/`:
  `npm install -D prisma @types/uuid`.
  (Jest, `@nestjs/testing`, ESLint, and Prettier are already scaffolded by the Nest CLI in
  T001 — confirm they exist in `devDependencies` rather than reinstalling.)
  **Done check**: `prisma` appears in `api/package.json` devDependencies.

- [ ] T004 Configure strict TypeScript in `api/tsconfig.json`: set `"strict": true`,
  `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`. Keep the Nest-generated
  `paths`/`baseUrl` as-is. **Done check**: `cd api && npx tsc --noEmit` runs (0 errors on the
  fresh app).

- [ ] T005 Add/confirm npm scripts in `api/package.json` `"scripts"`. Keep the Nest-generated
  `start`, `start:dev`, `build`, `lint`, `test`, `test:watch`, `test:cov` and ADD:
  `"typecheck": "tsc --noEmit -p tsconfig.json"`,
  `"test:unit": "jest --testPathPattern=test/unit"`,
  `"test:integration": "jest --testPathPattern=test/integration --runInBand"`,
  `"test:contract": "jest --testPathPattern=test/contract --runInBand"`,
  `"db:seed": "ts-node prisma/seed/seed.ts"`,
  `"prisma:generate": "prisma generate"`,
  `"prisma:migrate": "prisma migrate dev"`,
  `"prisma:deploy": "prisma migrate deploy"`.
  **Done check**: `cd api && npm run typecheck` works via the new script.

- [ ] T006 [P] Create `api/.env.example` documenting every variable from `data-model.md` §5 plus
  infra vars, each with a one-line comment: `DATABASE_URL`, `REDIS_URL`, `PORT` (default
  `3001`), `NODE_ENV` (default `development`), `AI_MODEL_PROVIDER` (`stub` default — no key
  needed), `AI_MODEL_NAME`, `AI_EMBEDDING_MODEL` (default `text-embedding-004`),
  `GEMINI_API_KEY` (empty by default), `AI_GEN_TEMPERATURE` (default `0.4`),
  `AI_GEN_MAX_OUTPUT_TOKENS` (default `2048`), `AI_MODEL_TIMEOUT_MS` (default `15000`),
  `AI_REPAIR_ATTEMPTS` (default `1`). **Done check**: `.env.example` lists all 12 keys; copy it
  to `api/.env` for local use (do not commit `.env`).

- [ ] T007 [P] Create `api/docker-compose.yml` with two services: `postgres` (image
  `pgvector/pgvector:pg16`, env `POSTGRES_USER=coachak`, `POSTGRES_PASSWORD=coachak`,
  `POSTGRES_DB=coachak_ai`, port `5432:5432`, a named volume) and `redis` (image
  `redis:7-alpine`, port `6379:6379`). Set `api/.env`'s `DATABASE_URL` to
  `postgresql://coachak:coachak@localhost:5432/coachak_ai` and `REDIS_URL` to
  `redis://localhost:6379`. **Done check**: `docker compose config` in `api/` validates with no
  errors.

- [ ] T008 [P] Create the full folder structure (empty folders with a `.gitkeep` where needed)
  exactly as in `plan.md` → "Source Code": `src/config`, `src/common/errors`,
  `src/common/structured-output`, `src/common/telemetry`, `src/common/logging`,
  `src/database/prisma`, `src/database/seed`, `src/redis`, `src/ai/pipeline`,
  `src/ai/context/sources`, `src/ai/memory`, `src/ai/prompt/templates`,
  `src/ai/model-router/providers`, `src/ai/recommendation`, `src/ai/planner`, `src/ai/schemas`,
  `test/unit`, `test/integration`, `test/contract`. **Done check**: all directories exist under
  `api/`.

**Checkpoint 1**: `docker compose up -d` (in `api/`) starts Postgres+pgvector and Redis;
`cd api && npm run start:dev` boots the default Nest app with no errors (ignore the default
port for now — it's changed in T012).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema + migrations, config, error/telemetry/logging plumbing, and seed
data every engine depends on.

**⚠️ No user story work may begin until this phase is complete.**

- [ ] T009 Confirm containers are running: `cd api && docker compose up -d` then
  `docker compose ps` shows both `postgres` and `redis` as `Up`. **Done check**: both services
  healthy/running.

- [ ] T010 Create `src/config/env.ts`: a Zod schema parsing `process.env` with every key from
  T006 (types: `DATABASE_URL`/`REDIS_URL`/`GEMINI_API_KEY` as string, `PORT` as coerced number
  default `3001`, `NODE_ENV` enum `development|test|production` default `development`,
  `AI_MODEL_PROVIDER` enum `stub|gemini` default `stub`, `AI_MODEL_NAME` string default
  `gemini-2.0-flash`, `AI_EMBEDDING_MODEL` string default `text-embedding-004`,
  `AI_GEN_TEMPERATURE` coerced number default `0.4`, `AI_GEN_MAX_OUTPUT_TOKENS` coerced number
  default `2048`, `AI_MODEL_TIMEOUT_MS` coerced number default `15000`, `AI_REPAIR_ATTEMPTS`
  coerced number default `1`). Export a typed `env` object; throw a clear error listing missing/
  invalid keys if parsing fails. **Done check**: importing `env` type-checks and resolves
  defaults with only `docker-compose` values set.

- [ ] T011 Create `src/config/ai.config.ts`: a small typed `AiConfig` object built from `env`
  (T010) with fields `provider`, `modelName`, `embeddingModel`, `geminiApiKey`, `generation:
  { temperature, maxOutputTokens, timeoutMs }`, `repairAttempts`. Register it via
  `@nestjs/config`'s `registerAs('ai', () => ({...}))` so it's injectable with
  `@Inject(aiConfig.KEY)`. **Done check**: file type-checks; no other file reads
  `process.env` directly for AI settings.

- [ ] T012 Update `src/main.ts`: `app.setGlobalPrefix('api/v1')`, listen on `env.PORT` (3001),
  `app.enableCors({ origin: true, credentials: true })` (dev-permissive; tighten in a later
  milestone), and use a global `ValidationPipe({ whitelist: true, transform: true })`.
  **Done check**: `npm run start:dev` serves at `http://localhost:3001/api/v1` (default Nest
  `/` route now responds at `/api/v1`).

- [ ] T013 Initialize Prisma: run in `api/`: `npx prisma init --datasource-provider postgresql`.
  This creates `prisma/schema.prisma` and a `.env` reference — point Prisma's `DATABASE_URL` at
  the same value as T006/T007. **Done check**: `prisma/schema.prisma` exists with a
  `datasource db { provider = "postgresql" ... }` block.

- [ ] T014 Write the full data model in `prisma/schema.prisma`, mirroring `DATABASE_SCHEMA.md`
  exactly (table names, columns, types) via `@map`/`@@map`. Use this as the schema body (keep
  the existing `generator client` and `datasource db` blocks above it):

  ```prisma
  model User {
    id             String   @id @default(uuid()) @db.Uuid
    email          String?  @unique
    fullName       String?  @map("full_name")
    age            Int?
    gender         String?
    heightCm       Int?     @map("height_cm")
    weightKg       Decimal? @map("weight_kg")
    goal           String?
    activityLevel  String?  @map("activity_level")
    createdAt      DateTime @default(now()) @map("created_at")

    workouts             Workout[]
    nutritionLogs        NutritionLog[]
    recoveryScores       RecoveryScore[]
    formAnalysisSessions FormAnalysisSession[]
    habits               Habit[]
    aiConversations      AiConversation[]
    aiMemory             AiMemory[]
    aiRequestLogs        AiRequestLog[]

    @@map("users")
  }

  model Workout {
    id               String   @id @default(uuid()) @db.Uuid
    userId           String   @map("user_id") @db.Uuid
    workoutName      String?  @map("workout_name")
    durationMinutes  Int?     @map("duration_minutes")
    caloriesBurned   Int?     @map("calories_burned")
    createdAt        DateTime @default(now()) @map("created_at")

    user User          @relation(fields: [userId], references: [id])
    sets WorkoutSet[]

    @@index([userId], map: "idx_workouts_user")
    @@map("workouts")
  }

  model Exercise {
    id            String  @id @default(uuid()) @db.Uuid
    name          String?
    category      String?
    muscleGroup   String? @map("muscle_group")
    difficulty    String?
    instructions  String?

    sets WorkoutSet[]

    @@map("exercises")
  }

  model WorkoutSet {
    id         String  @id @default(uuid()) @db.Uuid
    workoutId  String  @map("workout_id") @db.Uuid
    exerciseId String? @map("exercise_id") @db.Uuid
    reps       Int?
    weight     Decimal?
    setOrder   Int?    @map("set_order")

    workout  Workout   @relation(fields: [workoutId], references: [id])
    exercise Exercise? @relation(fields: [exerciseId], references: [id])

    @@map("workout_sets")
  }

  model FormAnalysisSession {
    id           String   @id @default(uuid()) @db.Uuid
    userId       String   @map("user_id") @db.Uuid
    exerciseType String?  @map("exercise_type")
    score        Decimal?
    repCount     Int?     @map("rep_count")
    createdAt    DateTime @default(now()) @map("created_at")

    user   User                  @relation(fields: [userId], references: [id])
    errors FormAnalysisError[]

    @@map("form_analysis_sessions")
  }

  model FormAnalysisError {
    id         String   @id @default(uuid()) @db.Uuid
    sessionId  String   @map("session_id") @db.Uuid
    errorCode  String?  @map("error_code")
    severity   String?
    detectedAt DateTime @default(now()) @map("detected_at")

    session FormAnalysisSession @relation(fields: [sessionId], references: [id])

    @@map("form_analysis_errors")
  }

  model NutritionLog {
    id        String   @id @default(uuid()) @db.Uuid
    userId    String   @map("user_id") @db.Uuid
    foodName  String?  @map("food_name")
    calories  Decimal?
    protein   Decimal?
    carbs     Decimal?
    fat       Decimal?
    mealType  String?  @map("meal_type")
    createdAt DateTime @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id])

    @@index([userId], map: "idx_nutrition_user")
    @@map("nutrition_logs")
  }

  model Habit {
    id           String @id @default(uuid()) @db.Uuid
    userId       String @map("user_id") @db.Uuid
    habitType    String? @map("habit_type")
    targetValue  Int?    @map("target_value")
    currentValue Int?    @map("current_value")
    date         DateTime? @db.Date

    user User @relation(fields: [userId], references: [id])

    @@map("habits")
  }

  model RecoveryScore {
    id        String   @id @default(uuid()) @db.Uuid
    userId    String   @map("user_id") @db.Uuid
    score     Decimal?
    reason    Json?
    createdAt DateTime @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id])

    @@index([userId], map: "idx_recovery_user")
    @@map("recovery_scores")
  }

  model AiConversation {
    id        String   @id @default(uuid()) @db.Uuid
    userId    String   @map("user_id") @db.Uuid
    role      String?
    message   String?
    createdAt DateTime @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id])

    @@map("ai_conversations")
  }

  model AiMemory {
    id        String                @id @default(uuid()) @db.Uuid
    userId    String                @map("user_id") @db.Uuid
    summary   String?
    embedding Unsupported("vector(768)")?
    createdAt DateTime              @default(now()) @map("created_at")

    user User @relation(fields: [userId], references: [id])

    @@index([userId], map: "idx_memory_user")
    @@map("ai_memory")
  }
  ```

  **Done check**: `npx prisma format` succeeds with no errors on this schema.

- [ ] T015 Add the milestone-introduced telemetry table to the SAME `prisma/schema.prisma`
  (append after `AiMemory`), copying fields exactly from `data-model.md` §2.2:

  ```prisma
  model AiRequestLog {
    id             String    @id @default(uuid()) @db.Uuid
    userId         String?   @map("user_id") @db.Uuid
    requestType    String?   @map("request_type")
    modelProvider  String?   @map("model_provider")
    modelName      String?   @map("model_name")
    promptVersion  String?   @map("prompt_version")
    latencyMs      Int?      @map("latency_ms")
    outcome        String?
    errorCode      String?   @map("error_code")
    inputTokens    Int?      @map("input_tokens")
    outputTokens   Int?      @map("output_tokens")
    estimatedCost  Decimal?  @map("estimated_cost")
    createdAt      DateTime  @default(now()) @map("created_at")

    user User? @relation(fields: [userId], references: [id])

    @@index([userId], map: "idx_ai_request_logs_user")
    @@index([requestType], map: "idx_ai_request_logs_type")
    @@map("ai_request_logs")
  }
  ```

  **Done check**: `npx prisma format` still succeeds; `AiRequestLog` appears in the schema.

- [ ] T016 Enable the `pgvector` extension BEFORE any table uses it. Run:
  `npx prisma migrate dev --name enable_pgvector --create-only`. Open the generated
  `prisma/migrations/<timestamp>_enable_pgvector/migration.sql` and replace its contents with
  exactly: `CREATE EXTENSION IF NOT EXISTS vector;`. Then run `npx prisma migrate dev` (no
  `--create-only`) to apply it. **Done check**: `psql`/`prisma studio` shows the `vector`
  extension is installed (or rerunning migrate reports "already applied").

- [ ] T017 Generate and apply the main migration from the schema in T014/T015: run
  `npx prisma migrate dev --name init_ai_platform`. Prisma will create all tables including
  `ai_memory.embedding` as a raw `vector(768)` column (via `Unsupported(...)`) since the
  extension now exists. **Done check**: `npx prisma studio` (or `\dt` in psql) lists all 11
  tables from T014 plus `ai_request_logs`.

- [ ] T018 Add the HNSW similarity index (research decision D2/D8, <100ms retrieval budget).
  Run: `npx prisma migrate dev --name add_memory_hnsw_index --create-only`. Replace the
  generated SQL with:
  `CREATE INDEX idx_ai_memory_embedding_hnsw ON ai_memory USING hnsw (embedding vector_cosine_ops);`.
  Apply with `npx prisma migrate dev`. **Done check**: the index appears in
  `\d ai_memory` (psql) or Prisma's introspection.

- [ ] T019 Run `npx prisma generate` to produce the Prisma Client. Create
  `src/database/prisma.service.ts`: a `PrismaService extends PrismaClient implements
  OnModuleInit, OnModuleDestroy` that calls `this.$connect()` / `this.$disconnect()`. Create
  `src/database/prisma.module.ts` (`@Global()`) exporting `PrismaService`. **Done check**:
  `PrismaService` injects cleanly into a throwaway controller and a test query (`SELECT 1`)
  succeeds.

- [ ] T020 [P] Create `src/redis/redis.service.ts`: wraps an `ioredis` client constructed from
  `env.REDIS_URL`, exposing `getJson<T>(key)`, `setJson(key, value, ttlSeconds)`, `del(key)`,
  and lifecycle hooks (`OnModuleDestroy` calls `quit()`). Create `src/redis/redis.module.ts`
  (`@Global()`) exporting `RedisService`. **Done check**: `setJson('x',{a:1},10)` then
  `getJson('x')` round-trips.

- [ ] T021 Create the typed error hierarchy `src/common/errors/ai-error.ts`: the
  `AiErrorCode` union and `AiError` class EXACTLY as in `contracts/ai-pipeline.md` §Error type
  (`MISSING_USER_CONTEXT`, `CONTEXT_ASSEMBLY_FAILED`, `PROMPT_BUILD_FAILED`,
  `OUTPUT_VALIDATION_FAILED`, `MODEL_UNAVAILABLE`, `MODEL_TIMEOUT`, `MODEL_RATE_LIMITED`,
  `UNKNOWN_AI_ERROR`). The class MUST NOT accept/store raw provider payloads or sensitive user
  content in its message. **Done check**: `new AiError('MODEL_TIMEOUT', 'timed out')`
  type-checks and `.code` is narrowed to `AiErrorCode`.

- [ ] T022 Create `src/common/errors/ai-exception.filter.ts`: a Nest `@Catch(AiError)`
  exception filter that responds with the envelope from `contracts/ai-endpoints.md`:
  `{ success: false, error: { code, message, requestId } }` and an appropriate HTTP status
  (e.g. `MODEL_UNAVAILABLE`/`MODEL_TIMEOUT` → 503, `MISSING_USER_CONTEXT` → 400,
  `OUTPUT_VALIDATION_FAILED`/`CONTEXT_ASSEMBLY_FAILED`/`PROMPT_BUILD_FAILED`/`UNKNOWN_AI_ERROR`
  → 500, `MODEL_RATE_LIMITED` → 429). Register it as `APP_FILTER` in `app.module.ts` (T026).
  **Done check**: throwing an `AiError('MODEL_TIMEOUT', ...)` from a test controller returns a
  503 with the exact envelope shape.

- [ ] T023 Create `src/common/structured-output/structured-output.util.ts` exporting:
  `toJsonSchema(schema: ZodType): object` (thin wrapper over `zod-to-json-schema`), and
  `parseStructured<T>(schema: ZodType<T>, raw: unknown): { success: true; data: T } | { success: false; error: string }`
  (wraps `schema.safeParse`, returning a readable error string on failure — this string is fed
  into the bounded repair re-prompt, never logged with sensitive content). **Done check**: a
  valid object parses to `{success:true,data}`; an invalid one returns `{success:false,error}`
  with a human-readable message.

- [ ] T024 Create `src/common/telemetry/ai-request-log.service.ts`: a
  `logAiRequest(entry: { userId?, requestType, modelProvider, modelName, promptVersion, latencyMs, outcome, errorCode?, inputTokens?, outputTokens?, estimatedCost? })`
  method that writes one row via `PrismaService.aiRequestLog.create(...)`. It MUST NOT accept
  or persist raw prompt/response fields — only the metadata listed. **Done check**: calling it
  inserts exactly one row visible via `prisma studio`.

- [ ] T025 Configure structured logging with redaction. Install is already done (T002,
  `nestjs-pino`/`pino-http`). Create `src/common/logging/logger.module.ts` importing
  `LoggerModule.forRoot({ pinoHttp: { level: env.NODE_ENV === 'production' ? 'info' : 'debug', redact: ['req.headers.authorization', 'req.headers.cookie', '*.geminiApiKey', '*.summary', '*.systemPrompt', '*.userPrompt'] } })`.
  Import this module first in `app.module.ts` (T026). **Done check**: `start:dev` logs are JSON
  (or pino-pretty in dev) and a manually logged object with a `summary` field shows `[Redacted]`.

- [ ] T026 Create `src/database/seed/seed.ts`: a standalone script (run via `ts-node`) that uses
  `PrismaClient` directly to insert TWO users: (1) `richUser` — full profile + 5 workouts (with
  1-2 sets each, varied `exerciseId`s you also insert into `exercises`) + 5 nutrition logs +
  3 recovery scores + 2 form_analysis_sessions (with 1 form_analysis_error each) + 3 habits
  (sleep/hydration/steps types) so every Context category has data; (2) `coldStartUser` — a
  bare row in `users` only, nothing else, to exercise cold-start behavior. Print both users'
  `id`s at the end so they can be used in manual testing. **Done check**: `npm run db:seed`
  runs without error and prints two UUIDs; `prisma studio` shows the rows.

- [ ] T027 Wire the root module. Update `src/app.module.ts` to import (in this order):
  `LoggerModule` (T025), `ConfigModule.forRoot({ isGlobal: true, load: [aiConfig] })` (T011),
  `PrismaModule` (T019), `RedisModule` (T020). Register `{ provide: APP_FILTER, useClass:
  AiExceptionFilter }` (T022) in the module's `providers`. **Done check**: `npm run start:dev`
  boots with no DI errors.

**Checkpoint 2**: Postgres has all 12 tables + pgvector extension + HNSW index; seed script
populates a rich user and a cold-start user; a thrown `AiError` returns the correct envelope;
`npm run typecheck && npm run lint` pass.

---

## Phase 3: User Story 1 — Complete Context Assembly (Priority: P1) 🎯 MVP

**Goal**: A reusable Context Engine that assembles one complete, typed Context Object per user
from all read sources, with explicit known-empty handling for missing data.

**Independent Test**: Call `ContextEngine.assembleContext(userId)` for both seed users; the
rich user's object has every category populated with `known:true`; the cold-start user's object
has every category present with `known:false` and empty arrays — never an error, never a
missing category.

- [ ] T028 [US1] Create `src/ai/schemas/context.schema.ts`: the `ContextObjectSchema` (and its
  exported `ContextObject` type) copied EXACTLY from `contracts/output-schemas.md` §Context
  Object, including `MemoryItemSchema` and the `KnownEmpty` helper. For this phase, `memory`
  will simply be populated with `[]` (Memory Engine wiring happens in Phase 5 / T046) — do not
  stub it with fake data. **Done check**: file type-checks; `ContextObjectSchema.parse({...})`
  succeeds on a hand-built minimal valid object.

- [ ] T029 [P] [US1] Create `src/ai/context/sources/profile.source.ts`: exports
  `getProfile(prisma, userId)` returning `{ fullName, age, gender, heightCm, weightKg, goal,
  activityLevel }` (nulls where absent) read from `prisma.user.findUnique`. Throw a clear error
  only if the user row itself doesn't exist (that's a caller bug, not cold-start).
  **Done check**: returns populated object for `richUser`, all-null-but-present object shape for
  `coldStartUser`.

- [ ] T030 [P] [US1] Create `src/ai/context/sources/workout.source.ts`: exports
  `getWorkoutHistory(prisma, userId)` returning `{ recent: [...], known: boolean }` — `recent`
  = up to the 10 most recent `workouts` rows (ordered `createdAt desc`) mapped to
  `{workoutName, durationMinutes, caloriesBurned, createdAt}`; `known = recent.length > 0`.
  Also export `getStreakDays(prisma, userId)` (consecutive-day count of distinct workout dates
  ending today or yesterday) returning `{ currentDays, known }`. **Done check**: rich user has
  `known:true` with populated `recent`; cold-start user has `known:false`, `recent:[]`,
  `currentDays:0`.

- [ ] T031 [P] [US1] Create `src/ai/context/sources/nutrition.source.ts`: exports
  `getNutritionHistory(prisma, userId)` returning `{ recent: [...], known }` from the 10 most
  recent `nutrition_logs` rows mapped to `{foodName, calories, protein, carbs, fat, mealType,
  createdAt}`. **Done check**: same known/empty behavior pattern as T030.

- [ ] T032 [P] [US1] Create `src/ai/context/sources/recovery.source.ts`: exports
  `getRecovery(prisma, userId)` returning `{ latestScore, trend, known }` from the most recent
  2 `recovery_scores` rows (trend = `'up'|'down'|'flat'|null` comparing the two). **Done
  check**: rich user gets a non-null `latestScore`; cold-start gets `null`/`known:false`.

- [ ] T033 [P] [US1] Create `src/ai/context/sources/form.source.ts`: exports
  `getFormScores(prisma, userId)` returning `{ recent: [...], recurringErrors: string[], known
  }` — `recent` from `form_analysis_sessions` (`exerciseType, score, repCount`), and
  `recurringErrors` = any `error_code` from `form_analysis_errors` (joined via `session_id`)
  appearing 2+ times across the user's sessions. **Done check**: matches seed data for both
  users.

- [ ] T034 [P] [US1] Create `src/ai/context/sources/habits.source.ts`: exports
  `getPreferences(prisma, userId)` returning `{ known, ...habitFields }` derived from the most
  recent `habits` row per `habit_type` (sleep/hydration/steps), e.g.
  `{ known: true, sleepTarget, hydrationTargetMl, stepsTarget }` when present, else
  `{ known: false }`. **Done check**: matches seed data for both users.

- [ ] T035 [US1] Create `src/ai/context/context-engine.service.ts` (`ContextEngineService`)
  with `async assembleContext(userId: string, languagePreference: 'ar'|'en' = 'ar', memory: MemoryItem[] = []): Promise<ContextObject>`.
  It calls every source from T029–T034 (in parallel via `Promise.all`), derives `goals` from
  `profile.goal`, derives `progress` (a small `metrics` record — e.g. `{ workoutsLast30Days,
  avgFormScore }` — with `known` true only if any input is known), sets `memory` to the passed-
  in array, sets `assembledAt` to `new Date().toISOString()`, and returns the object **validated
  through `ContextObjectSchema.parse(...)` before returning** (fail loudly on a bug, never
  return a malformed context). **Done check**: for `richUser`, every `known` flag is `true`
  where seed data exists; for `coldStartUser`, every `known` flag is `false` and arrays are
  empty — result always parses against `ContextObjectSchema`.

- [ ] T036 [US1] Add Redis caching to `ContextEngineService`: before assembling, check
  `redis.getJson('context:' + userId)`; if present and less than 30s old (store an
  `assembledAt`-based TTL of 30 via `setJson(..., 30)`), return it; otherwise assemble fresh and
  cache the result. Add a `invalidate(userId)` method (`redis.del('context:' + userId)`) — this
  will be called by the Memory Engine in Phase 5 whenever memory changes for that user. **Done
  check**: two calls within 30s for the same user hit the cache (add a temporary log line to
  confirm, then remove it).

- [ ] T037 [US1] Write unit tests `test/unit/context-engine.spec.ts` using an in-memory/mock
  Prisma (or a lightweight fake implementing only the methods the sources call) asserting: (a)
  a user with all data returns every category `known:true`; (b) a user with zero rows anywhere
  returns every category `known:false` with empty arrays, and the call does NOT throw.
  **Done check**: `npm run test:unit` passes both cases.

- [ ] T038 [US1] Write an integration test `test/integration/context-engine.integration.spec.ts`
  running against the real seeded database (T026): assemble context for both `richUser.id` and
  `coldStartUser.id` and assert the same known/empty rules as T037, plus that the result
  validates against `ContextObjectSchema`. **Done check**: `npm run test:integration` passes
  (requires `docker compose up -d` + `npm run db:seed` first).

**Checkpoint 3 (MVP)**: `ContextEngineService.assembleContext` produces a schema-valid, fully
populated-or-known-empty Context Object for both seed users, cached in Redis. `npm run
typecheck && npm run lint` pass.

---

## Phase 4: User Story 2 — Mediated Generation with Structured Output (Priority: P1)

**Goal**: The Model Router (Gemini + Stub providers), the Prompt Builder, and the orchestrating
`AiPipelineService` that ties Context → Prompt → Model → validated JSON together, with bounded
repair and typed errors. This is the core of AI-Platform Mediation.

**Independent Test**: Call `AiPipeline.generate({ userId, requestType: 'diagnostic.ping',
schema: DiagnosticSchema })` with `AI_MODEL_PROVIDER=stub`; get back schema-valid data, a
`provider` field of `'stub'`, and one `ai_request_logs` row. Switch env to a second registered
stub-like provider and confirm the `provider` field changes with zero code edits.

**Depends on**: US1 (Context Engine, Phase 3) for step 3 of the pipeline.

- [ ] T039 [US2] Create `src/ai/model-router/model-provider.interface.ts`: the
  `StructuredRequest<T>`, `StructuredResponse`, and `ModelProvider` interfaces copied EXACTLY
  from `contracts/model-router.md` §Provider interface. **Done check**: file type-checks with
  no implementation yet.

- [ ] T040 [P] [US2] Create `src/ai/model-router/providers/stub.provider.ts`
  (`StubModelProvider implements ModelProvider`, `name = 'stub'`):
  - `generateStructured(req)`: build a deterministic object shaped to satisfy `req.schema` by
    walking simple heuristics (e.g., a small helper that fills strings with a short deterministic
    phrase DERIVED FROM a hash of `req.userPrompt` — so different prompts/contexts produce
    different text, which Phase 6's SC-005 test depends on — fills numbers with small
    deterministic values, arrays with 1-2 generated items, enums with their first option) and
    return `{ raw, usage: { inputTokens: req.userPrompt.length, outputTokens: 64 }, model:
    'stub-v1' }`.
  - `embed(text)`: return a deterministic 768-length `number[]` derived from a seeded hash of
    `text` (same input → same vector; different input → different vector; values roughly in
    `[-1, 1]`).
  - Accept an optional constructor `failureMode?: 'timeout'|'unavailable'|'rateLimited'` (all
    default `undefined`) — when set, `generateStructured`/`embed` throw a plain `Error` with a
    matching message instead of succeeding (used by Phase 8 error-path tests).
  **Done check**: same input text → same embedding vector on repeated calls; different input →
  different vector; `generateStructured` returns parseable JSON for a sample schema.

- [ ] T041 [P] [US2] Create `src/ai/model-router/providers/gemini.provider.ts`
  (`GeminiProvider implements ModelProvider`, `name = 'gemini'`), using `@google/generative-ai`
  and `AiConfig` (T011):
  - `generateStructured(req)`: call the model with `generationConfig: { responseMimeType:
    'application/json', responseSchema: req.jsonSchema, temperature, maxOutputTokens }` and the
    combined system/user prompt; parse `response.text()` as JSON; return `{ raw, usage: {
    inputTokens, outputTokens } , model: aiConfig.modelName }` using the SDK's usage metadata
    when available.
  - `embed(text)`: call the embedding model (`aiConfig.embeddingModel`) and return the 768-dim
    vector.
  - Wrap all SDK calls in try/catch: map timeouts → throw `Error('MODEL_TIMEOUT')`, auth/
    unavailable → `Error('MODEL_UNAVAILABLE')`, 429 → `Error('MODEL_RATE_LIMITED')` (the
    pipeline, not the provider, converts these to `AiError` — see T044). NEVER let a raw SDK
    error object escape this file. **Done check**: file type-checks; a manual call with a real
    `GEMINI_API_KEY` (optional, not required to proceed) returns valid JSON.

- [ ] T042 [US2] Create `src/ai/model-router/model-router.service.ts`
  (`ModelRouterService`): on construction, reads `AiConfig.provider` and picks the matching
  provider instance (`stub` → `StubModelProvider`, `gemini` → `GeminiProvider`) exposing it as
  `readonly active: ModelProvider`. Exposes `generateStructured(req)` and `embed(text)` that
  simply delegate to `this.active`. **Done check**: with `AI_MODEL_PROVIDER=stub`,
  `modelRouter.active.name === 'stub'`; changing the env var (and restarting) changes it to
  `'gemini'` with no code change.

- [ ] T043 [US2] Create the prompt template registry types in
  `src/ai/prompt/templates/template.types.ts`: `PromptTemplate<T>` interface with
  `requestType: string`, `version: string`, `schema: ZodType<T>`, and
  `build(context: ContextObject, params?: Record<string, unknown>): { systemPrompt: string; userPrompt: string }`.
  Create `src/ai/prompt/templates/registry.ts` exporting a `Map<string, PromptTemplate<unknown>>`
  and a `registerTemplate(t)` helper. **Done check**: types compile.

- [ ] T044 [US2] Create `src/ai/prompt/templates/diagnostic.template.ts`: a minimal
  `PromptTemplate` for `requestType: 'diagnostic.ping'` with a tiny Zod schema
  `z.object({ echo: z.string(), receivedAt: z.string() })`, whose `systemPrompt` is a short
  friendly-tone instruction (per constitution: "friendly, motivating, professional, never
  generic/sarcastic") and `userPrompt` includes `context.userId` and `context.assembledAt`.
  Register it in `registry.ts` at module load (import it from `prompt-builder.module.ts` in
  T045). This template exists ONLY to prove the pipeline end-to-end; it is not a product
  feature. **Done check**: `registry.get('diagnostic.ping')` returns the template.

- [ ] T045 [US2] Create `src/ai/prompt/prompt-builder.service.ts` (`PromptBuilderService`):
  `build(requestType: string, context: ContextObject, params?: Record<string, unknown>)` looks
  up the template in the registry; if missing, throw `AiError('PROMPT_BUILD_FAILED', ...)`;
  otherwise call `template.build(context, params)` and return
  `{ systemPrompt, userPrompt, schema: template.schema, version: template.version, requestType }`.
  Prompt text MUST come only from the template's `build()` — this service does no string
  concatenation of its own beyond what the template returns. **Done check**: building
  `'diagnostic.ping'` with a sample context returns all four fields; an unknown request type
  throws `PROMPT_BUILD_FAILED`.

- [ ] T046 [US2] Create `src/ai/pipeline/ai-pipeline.service.ts` (`AiPipelineService`)
  implementing `generate<T>(input: AiGenerateInput<T>): Promise<AiGenerateResult<T>>` per
  `contracts/ai-pipeline.md` §Ordered flow, steps 1, 3–7 (step 2, memory retrieval, is wired in
  Phase 5 — for now pass `memory: []` into `ContextEngineService.assembleContext`):
  1. If `!input.userId` → `throw new AiError('MISSING_USER_CONTEXT', ...)`.
  2. *(memory — Phase 5)*
  3. `const context = await contextEngine.assembleContext(input.userId, ..., [])`; wrap in
     try/catch → `AiError('CONTEXT_ASSEMBLY_FAILED', ...)` on failure.
  4. `const prompt = promptBuilder.build(input.requestType, context, input.params)`.
  5. Call `modelRouter.generateStructured({ ...prompt, jsonSchema: toJsonSchema(prompt.schema) })`;
     `parseStructured(prompt.schema, response.raw)`; on failure, retry ONCE by re-calling
     `generateStructured` with the validation error appended to the user prompt (bounded repair,
     `aiConfig.repairAttempts` times, default 1); still invalid →
     `AiError('OUTPUT_VALIDATION_FAILED', ...)`. Map provider-thrown `Error('MODEL_TIMEOUT'|
     'MODEL_UNAVAILABLE'|'MODEL_RATE_LIMITED')` messages to the matching `AiError` code; anything
     else unexpected → `AiError('UNKNOWN_AI_ERROR', ...)`.
  6. Always call `aiRequestLogService.logAiRequest({...})` with the outcome (`success`/
     `repaired`/`error`), even when step 5 throws (use `try/finally`).
  7. Return `{ data, provider: modelRouter.active.name, model: response.model, promptVersion:
     prompt.version, outcome, latencyMs, usage }`.
  **Done check**: with `AI_MODEL_PROVIDER=stub`, calling `generate` with `requestType:
  'diagnostic.ping'` and `schema: DiagnosticSchema` for `richUser.id` returns schema-valid
  `data`, `provider:'stub'`, and writes one `ai_request_logs` row.

- [ ] T047 [US2] Wire `AiModule` (`src/ai/ai.module.ts`): declare/export
  `ContextEngineService`, `ModelRouterService`, `PromptBuilderService`, `AiPipelineService`,
  and import `PrismaModule`/`RedisModule` (already global) as needed. Import `AiModule` into
  `app.module.ts`. **Done check**: `npm run start:dev` boots with `AiPipelineService`
  injectable.

- [ ] T048 [US2] Create a minimal `src/ai/ai.controller.ts` with ONE temporary diagnostic
  endpoint: `POST /api/v1/ai/diagnostic` reading `userId` from the request body (no real auth
  yet — this milestone has no user-facing auth; accept `userId` explicitly in the body for
  verification purposes only) and calling
  `aiPipeline.generate({ userId, requestType: 'diagnostic.ping', schema: DiagnosticSchema })`,
  returning `{ success: true, data: result }`. **Done check**:
  `curl -X POST localhost:3001/api/v1/ai/diagnostic -H 'content-type: application/json' -d '{"userId":"<richUser.id>"}'`
  returns a `success:true` envelope with schema-valid `data`.

- [ ] T049 [US2] Write unit tests `test/unit/ai-pipeline.spec.ts` with `StubModelProvider`
  injected directly (bypass DI config, construct the pipeline with fakes/mocks for
  `ContextEngineService`/`PromptBuilderService` returning fixed values): (a) success path
  returns valid data with `outcome:'success'`; (b) a schema that the stub's first attempt fails
  (simulate by wrapping `parseStructured` to fail once) exercises the bounded repair and returns
  `outcome:'repaired'`; (c) missing `userId` throws `AiError('MISSING_USER_CONTEXT')` without
  calling the model at all. **Done check**: `npm run test:unit` passes all three.

- [ ] T050 [US2] Write an integration test `test/integration/model-swap.integration.spec.ts`
  proving FR-009/SC-003 structurally: construct `ModelRouterService` twice, once with
  `AiConfig.provider = 'stub'` and once with a second instance of `StubModelProvider` registered
  under a different constructor arg (e.g., a `name` override or a second lightweight fake
  provider) selected via config, and assert `modelRouter.active.name` changes correctly with
  **no changes to `AiPipelineService` or any engine code** — only the config value differs.
  **Done check**: `npm run test:integration` passes; the test file/comment clearly states this
  proves "swap by configuration only."

**Checkpoint 4**: `POST /api/v1/ai/diagnostic` returns schema-valid, telemetry-logged output via
the Stub provider end-to-end; provider selection is proven config-driven; bounded repair works;
`npm run typecheck && npm run lint` pass.

---

## Phase 5: User Story 3 — Long-Term Memory (Priority: P2)

**Goal**: Store and retrieve durable user facts via pgvector cosine similarity in <100ms, wired
into both the Context Engine and the pipeline, with full per-user deletion.

**Independent Test**: Store 5 memories for a user; retrieve top-k for a situation string and
confirm the most relevant come back within 100ms; confirm they appear inside the next assembled
Context Object; delete all memory for the user and confirm retrieval returns empty.

**Depends on**: US1 (Context Engine), US2 (Model Router for embeddings, Pipeline).

- [ ] T051 [US3] Create `src/ai/memory/memory-engine.service.ts` (`MemoryEngineService`) with:
  - `async storeMemory(userId: string, summary: string): Promise<void>`: `const embedding =
    await modelRouter.embed(summary)`; insert via raw SQL (per rule #8):
    `prisma.$executeRaw`\`INSERT INTO ai_memory (id, user_id, summary, embedding, created_at) VALUES (gen_random_uuid(), ${userId}::uuid, ${summary}, ${embedding}::vector, now())\`
    (use the `pgvector` text array syntax `'[' + embedding.join(',') + ']'` cast to `::vector`
    since Prisma's raw tagged template needs a plain string, not a JS array, for a vector
    literal).
  - `async retrieveRelevant(userId: string, situation: string, k = 5): Promise<MemoryItem[]>`:
    embed `situation`, then `prisma.$queryRaw`\`SELECT id, summary, created_at, 1 - (embedding <=> ${vectorLiteral}::vector) AS relevance_score FROM ai_memory WHERE user_id = ${userId}::uuid ORDER BY embedding <=> ${vectorLiteral}::vector LIMIT ${k}\`,
    mapped to `MemoryItemSchema` shape (`relevanceScore` clamped to `[0,1]`).
  - `async deleteAllForUser(userId: string): Promise<number>`:
    `prisma.aiMemory.deleteMany({ where: { userId } })` (this is a normal delete with no
    `embedding` access, so the standard Prisma client call is fine here) returning the deleted
    count.
  **Done check**: storing then retrieving returns the stored item with a `relevanceScore`
  between 0 and 1; deleting removes it from a subsequent retrieval.

- [ ] T052 [US3] Wire memory into the Context Engine: update `ContextEngineService.assembleContext`
  (T035) to accept the already-retrieved `memory: MemoryItem[]` argument (already in its
  signature) and simply place it into `context.memory` — no change needed to the retrieval
  logic itself, just confirm it flows through end to end from the pipeline (T053). **Done
  check**: assembling context with a non-empty `memory` array produces a context object whose
  `memory` field matches it.

- [ ] T053 [US3] Update `AiPipelineService.generate` (T046) to implement the previously-skipped
  step 2: before assembling context, call
  `const memory = input.situation ? await memoryEngine.retrieveRelevant(input.userId, input.situation) : []`
  and pass it into `contextEngine.assembleContext(input.userId, ..., memory)`. Also call
  `contextEngine.invalidate(userId)` (T036) from `MemoryEngineService.storeMemory` and
  `deleteAllForUser` so cached context never serves stale memory. **Done check**: a
  `diagnostic.ping` request with a `situation` that matches a previously stored memory includes
  that memory's `summary` inside the context passed to the Prompt Builder (add a temporary log
  to confirm, then remove).

- [ ] T054 [US3] Add memory endpoints to `src/ai/ai.controller.ts` per `contracts/ai-endpoints.md`
  §Memory management: `POST /api/v1/ai/memory` (`{ userId, summary }` → calls `storeMemory`),
  `GET /api/v1/ai/memory` (`?userId=&situation=` → calls `retrieveRelevant`, returns
  `MemoryItem[]`), `DELETE /api/v1/ai/memory` (`?userId=` → calls `deleteAllForUser`, returns
  `{ deletedCount }`). (Same verification-only auth note as T048 — `userId` passed explicitly
  until real auth exists.) **Done check**: all three curl commands from `quickstart.md`
  Scenario 3 work.

- [ ] T055 [US3] Write unit tests `test/unit/memory-engine.spec.ts` using `StubModelProvider`'s
  deterministic `embed`: mock the Prisma raw-query calls (or use a small in-memory vector store
  fake implementing cosine distance) to assert retrieval ranks a semantically "closer" stub
  embedding above a "farther" one, and that `deleteAllForUser` empties results. **Done check**:
  `npm run test:unit` passes.

- [ ] T056 [US3] Write an integration test `test/integration/memory-engine.integration.spec.ts`
  against the real database: store 10 memories for a seeded user, measure
  `retrieveRelevant(userId, situation, 5)` wall-clock time with `performance.now()`, and assert
  it is under 100ms (SC-004); then call `deleteAllForUser` and assert a subsequent retrieval
  returns `[]` (SC-009). **Done check**: `npm run test:integration` passes and prints the
  measured latency.

**Checkpoint 5**: Memory store/retrieve/delete works against real pgvector; retrieval is
measured under 100ms; the pipeline includes relevant memory in every context it assembles;
`npm run typecheck && npm run lint` pass.

---

## Phase 6: User Story 4 — Context-Aware Recommendations (Priority: P2)

**Goal**: A Recommendation Engine producing structured, context-referencing recommendations for
all five types (workout, nutrition, recovery, hydration, sleep) through the mediated pipeline.

**Independent Test**: Request each recommendation type for the rich seeded user and for a
second, differently-seeded user; every response validates against `RecommendationSchema` and
the two users' `reason` fields differ meaningfully (not boilerplate).

**Depends on**: US1 (Context), US2 (Pipeline/Prompt/Router), benefits from US3 (Memory) but
does not hard-require it.

- [ ] T057 [US4] Create `src/ai/schemas/recommendation.schema.ts`: `RecommendationTypeSchema`
  and `RecommendationSchema` copied EXACTLY from `contracts/output-schemas.md`
  §Recommendation. **Done check**: file type-checks.

- [ ] T058 [P] [US4] Create `src/ai/prompt/templates/recommendation.template.ts`: ONE
  parametrized `PromptTemplate` factory `buildRecommendationTemplate(type: RecommendationType):
  PromptTemplate<Recommendation>` registered for `requestType: 'recommendation.workout'`,
  `'recommendation.nutrition'`, `'recommendation.recovery'`, `'recommendation.hydration'`,
  `'recommendation.sleep'` (call the factory 5 times and register each in `registry.ts`). The
  `build(context, params)` function's `userPrompt` MUST explicitly reference concrete context
  fields relevant to `type` (e.g., for `workout`: recent `workoutHistory`, `streak`,
  `formScores.recurringErrors`; for `nutrition`: `nutritionHistory`, `goals`; for `recovery`:
  `recovery`; for `hydration`/`sleep`: `preferences`) and instruct the model to write `reason`
  by name-checking that data, in the user's `languagePreference`, in a friendly/motivating/
  professional tone (never generic, never sarcastic — constitution III). **Done check**: all 5
  request types resolve in `registry.ts`; `.version` is set (e.g., `'v1'`) on each.

- [ ] T059 [US4] Create `src/ai/recommendation/recommendation-engine.service.ts`
  (`RecommendationEngineService`) with
  `async generate(userId: string, type: RecommendationType, situation?: string): Promise<AiGenerateResult<Recommendation>>`
  that calls `aiPipeline.generate({ userId, requestType: 'recommendation.' + type, situation,
  schema: RecommendationSchema })`. **Done check**: calling it for each of the 5 types with the
  Stub provider returns schema-valid results.

- [ ] T060 [US4] Add `POST /api/v1/ai/recommendations` to `src/ai/ai.controller.ts` per
  `contracts/ai-endpoints.md`: body `{ userId, type, situation? }` (validate `type` is one of
  the 5 via a `class-validator` DTO or a Zod-based pipe), returns
  `{ success: true, data: recommendation }`. Register `RecommendationEngineService` in
  `AiModule`. **Done check**:
  `curl -X POST localhost:3001/api/v1/ai/recommendations -d '{"userId":"<id>","type":"workout"}' -H 'content-type: application/json'`
  returns a valid recommendation.

- [ ] T061 [US4] Write unit tests `test/unit/recommendation-engine.spec.ts` (Stub provider,
  fake context) asserting: (a) all 5 `type` values resolve to a distinct registered template and
  produce schema-valid output; (b) an unsupported type is rejected before reaching the pipeline
  (validation, not a 500). **Done check**: `npm run test:unit` passes.

- [ ] T062 [US4] Write an integration test `test/integration/recommendation-engine.integration.spec.ts`
  (SC-005): generate the same `type` (e.g. `'workout'`) for `richUser.id` and `coldStartUser.id`
  and assert the returned `recommendation`/`reason` strings are NOT identical (the Stub
  provider's context-derived variability from T040 makes this meaningful without needing a live
  model). **Done check**: `npm run test:integration` passes and the test explicitly asserts
  inequality.

**Checkpoint 6**: `/api/v1/ai/recommendations` returns structured, context-referencing output
for all 5 types; two different users get different results; `npm run typecheck && npm run
lint` pass.

---

## Phase 7: User Story 5 — Adaptive Daily & Weekly Planning (Priority: P3)

**Goal**: A Planner Engine producing structured daily and weekly plans that adapt to the user's
progress, through the same mediated pipeline.

**Independent Test**: Request a daily plan and a weekly plan for the rich seeded user; both
validate against their schemas (weekly has exactly 7 internally consistent days); after
changing that user's seeded recovery/workout data, a regenerated plan differs.

**Depends on**: US1, US2. Benefits from US3/US4 but does not hard-require them.

- [ ] T063 [US5] Create `src/ai/schemas/plan.schema.ts`: `MealSchema`, `DailyPlanSchema`, and
  `WeeklyPlanSchema` copied EXACTLY from `contracts/output-schemas.md` §Daily Plan / §Weekly
  Plan (weekly `days` MUST be `z.array(DailyPlanSchema).length(7)`). **Done check**: file
  type-checks.

- [ ] T064 [P] [US5] Create `src/ai/prompt/templates/plan.template.ts`: register
  `requestType: 'plan.daily'` (schema `DailyPlanSchema`) whose `userPrompt` instructs the model
  to produce one coherent day (workout OR rest based on `streak`/`recovery`, meals summing to a
  sensible calorie target derived from `profile`/`goals`, hydration target, sleep/recovery
  notes, and 2-4 `tasks`) and `requestType: 'plan.weekly'` (schema `WeeklyPlanSchema`) whose
  `userPrompt` instructs the model to produce 7 internally consistent days sharing one weekly
  `focus`, varying workout emphasis and avoiding repeating the same meals every day. Both use
  the user's `languagePreference`. **Done check**: both request types resolve in `registry.ts`.

- [ ] T065 [US5] Create `src/ai/planner/planner-engine.service.ts` (`PlannerEngineService`)
  with `async generateDailyPlan(userId: string, date?: string)` and
  `async generateWeeklyPlan(userId: string, weekOf?: string)`, each calling
  `aiPipeline.generate({ userId, requestType: 'plan.daily'|'plan.weekly', params: { date |
  weekOf }, schema: DailyPlanSchema | WeeklyPlanSchema })`. **Done check**: both methods return
  schema-valid results with the Stub provider.

- [ ] T066 [US5] Add `GET /api/v1/ai/daily-plan` (`?userId=&date=`) and
  `GET /api/v1/ai/weekly-plan` (`?userId=&weekOf=`) to `src/ai/ai.controller.ts` per
  `contracts/ai-endpoints.md`. Register `PlannerEngineService` in `AiModule`. **Done check**:
  both curl commands from `quickstart.md` Scenario 5 return valid envelopes.

- [ ] T067 [US5] Write unit tests `test/unit/planner-engine.spec.ts` (Stub provider) asserting:
  daily plan validates against `DailyPlanSchema`; weekly plan validates against
  `WeeklyPlanSchema` with exactly 7 `days`. **Done check**: `npm run test:unit` passes.

- [ ] T068 [US5] Write an integration test `test/integration/planner-adapts.integration.spec.ts`:
  generate a daily plan for a seeded user, then insert a new `recovery_scores` row for that user
  with a materially different score (e.g., very low recovery) directly via Prisma, regenerate
  the daily plan, and assert the plan output differs (e.g., workout intensity/rest
  recommendation changes) — again relying on the Stub provider's context-derived variability.
  **Done check**: `npm run test:integration` passes and explicitly asserts the two plans differ.

**Checkpoint 7**: `/api/v1/ai/daily-plan` and `/api/v1/ai/weekly-plan` return valid, internally
consistent, progress-adaptive plans; `npm run typecheck && npm run lint` pass.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Prove the mediation, privacy, and resilience guarantees hold everywhere, and wire
CI/docs for the new backend package.

- [ ] T069 [P] Telemetry audit: grep `src/ai/` for every call site that reaches
  `ModelRouterService` and confirm each one flows through `AiPipelineService.generate` (never
  called directly by an engine) so that EVERY generation writes exactly one `ai_request_logs`
  row, including on error paths (`outcome:'error'`, `errorCode` set). **Done check**: manual
  trace confirms no engine bypasses the pipeline; SC-006 (100% telemetry coverage) holds by
  construction.

- [ ] T070 [P] Privacy/data-minimization audit: grep `src/ai/prompt/templates/` for any field
  being sent to the model that isn't necessary for the request (e.g., raw `email` should never
  appear in a prompt). Confirm the pino redaction list (T025) still covers
  `summary`/`systemPrompt`/`userPrompt`/`geminiApiKey`. Confirm `ai_request_logs` (T024) never
  receives prompt/response text, only metadata. **Done check**: no prompt template references
  `profile.email`; a manual log inspection shows redacted fields (SC-010).

- [ ] T071 [P] Error-path coverage: write `test/unit/ai-pipeline-errors.spec.ts` using
  `StubModelProvider`'s `failureMode` (T040) to exercise all three provider failure branches
  (`timeout`, `unavailable`, `rateLimited`) through `AiPipelineService.generate`, asserting each
  maps to the correct `AiErrorCode` and that no raw `Error` object/message leaks past the
  `AiError` (SC-007). **Done check**: `npm run test:unit` passes for all three failure modes.

- [ ] T072 Extend `.github/workflows/ci.yml` (repo root, already exists from Milestone 1) with a
  second job `api` (parallel to the existing `web` job): checkout, setup Node 20, spin up
  `postgres` (image `pgvector/pgvector:pg16`) and `redis` service containers, `npm install` in
  `api/`, `npx prisma generate`, `npx prisma migrate deploy`, then run `npm run lint`, `npm run
  typecheck`, `npm run build`, `npm run test:unit`, `npm run test:integration` (against the
  service containers; `AI_MODEL_PROVIDER=stub` so no secret is required). Do NOT run
  `test:contract` in CI. **Done check**: workflow YAML is valid; the `api` job is independent of
  the `web` job.

- [ ] T073 Write `api/README.md`: prerequisites (Node 20, Docker), setup (`cp .env.example
  .env`, `docker compose up -d`, `npm install`, `npx prisma migrate deploy`, `npm run db:seed`,
  `npm run start:dev`), scripts table, how to switch `AI_MODEL_PROVIDER` to `gemini`, and links
  to `spec.md`/`plan.md`/the four `contracts/*.md` files. **Done check**: following the README
  from a fresh clone yields a running API on port 3001.

- [ ] T074 Run the full `quickstart.md` validation (all 6 scenarios) end to end with
  `AI_MODEL_PROVIDER=stub`, and fix any gaps found. **Done check**: every quickstart scenario
  passes as written.

- [ ] T075 Final constitution/Definition-of-Done review for Milestone 2: confirm (a) no file
  outside `providers/` imports a model SDK (rule #3), (b) no prompt text exists outside
  `prompt/templates/` (rule #4), (c) every schema in `src/ai/schemas/` matches
  `contracts/output-schemas.md` verbatim, (d) switching `AI_MODEL_PROVIDER` requires no code
  change, (e) `npm run typecheck && npm run lint && npm run build` all pass, (f) unit +
  integration suites are green. **Done check**: all six confirmed; Milestone 2 Definition of
  Done satisfied.

---

## Dependencies & Execution Order

### Phase order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** must finish before any user story.
- **Phase 3 (US1 Context Engine)** is the MVP and must come first among stories — every other
  engine consumes the Context Object.
- **Phase 4 (US2 Prompt Builder + Model Router + Pipeline)** depends on US1 and completes the
  minimum mediated pipeline.
- **Phase 5 (US3 Memory Engine)** depends on US1 + US2 (uses `ModelRouter.embed` and plugs into
  the pipeline's step 2).
- **Phase 6 (US4 Recommendation Engine)** and **Phase 7 (US5 Planner Engine)** both depend on
  US1 + US2 only; they benefit from US3 (richer context) but are independently testable without
  it, and can be built in parallel by two developers once Phase 4 is done.
- **Phase 8 (Polish)** last.

### Story dependency summary

- US1 (P1): after Foundational. No dependency on other stories. **MVP.**
- US2 (P1): after US1 (needs Context Engine for pipeline step 3).
- US3 (P2): after US1 + US2.
- US4 (P2): after US1 + US2; independent of US3 (situation-based memory lookup degrades to `[]`
  if US3 isn't wired yet, but by this point in the plan it will be).
- US5 (P3): after US1 + US2; independent of US3/US4.

### Within a story

- Schemas before templates; templates before engines; engines before controller endpoints;
  unit tests before/alongside implementation; integration tests after the real DB path works.
- Run the phase Checkpoint before advancing.

---

## Parallel Execution Examples

```text
# Phase 3 context sources (after T028): each source file is independent
T029 (profile) | T030 (workout) | T031 (nutrition) | T032 (recovery) | T033 (form) | T034 (habits)

# Phase 4 providers (after T039): independent files
T040 (Stub provider) | T041 (Gemini provider)

# Phase 6 / Phase 7: independently testable stories once Phase 4 is done
Phase 6 (Recommendation Engine) | Phase 7 (Planner Engine)

# Phase 8 audits: independent read-only passes
T069 (telemetry) | T070 (privacy) | T071 (error paths)
```

---

## Implementation Strategy

### MVP first

1. Phase 1 (Setup) → Phase 2 (Foundational) → Phase 3 (US1 Context Engine).
2. **STOP and validate**: both seed users produce correct known/empty Context Objects
   (Checkpoint 3).
3. This is a demoable MVP: a reusable, cache-backed Context Engine — the foundation every AI
   feature will depend on.

### Incremental delivery

1. Add US2 (Prompt Builder + Model Router + Pipeline) → validate the diagnostic endpoint
   end-to-end with the Stub provider (Checkpoint 4). This is the first point the full mediation
   guarantee (Constitution III) is provably true.
2. Add US3 (Memory Engine) → validate <100ms retrieval + memory flowing into context
   (Checkpoint 5).
3. Add US4 (Recommendations) → validate context-aware, schema-valid recommendations
   (Checkpoint 6).
4. Add US5 (Planner) → validate adaptive daily/weekly plans (Checkpoint 7).
5. Polish (Phase 8) → validate full Definition of Done + quickstart + CI.

### Suggested MVP scope

**Phases 1–4 (Setup + Foundational + US1 + US2)** — the smallest slice that proves the entire
mediated pipeline works end-to-end with real (seeded) context and a swappable model provider.

---

## Notes

- `[P]` = different file, no unfinished dependency → safe to parallelize.
- `[USx]` maps each task to its user story for traceability.
- Run `cd api && npm run typecheck && npm run lint` after every task; run the phase Checkpoint
  before moving on.
- Do NOT implement UI, real auth, real feature data sources, or the vision pipeline — this
  milestone is AI infrastructure only, built against seeded data per `research.md` decision D7.
- Schema shapes, the pipeline flow, the provider interface, and endpoint behavior are copied
  verbatim from `contracts/` — always defer to those files when in doubt.
- Every generation MUST go through `AiPipelineService`. If a task ever seems to need a direct
  model call outside `src/ai/model-router/providers/`, stop and re-read rule #3.
