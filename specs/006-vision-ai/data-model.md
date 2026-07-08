# Phase 1 Data Model: Vision AI

This milestone persists **only session summaries**. The heavy runtime state (landmarks, phases, per-frame data) lives client-side and is never stored. Persistence extends the two pre-existing skeleton tables `FormAnalysisSession` and `FormAnalysisError`.

Legend: **[existing]** already in `schema.prisma`; **[add]** new field this milestone; **[client]** ephemeral, never persisted.

---

## 1. Persisted entities (PostgreSQL / Prisma)

### 1.1 FormAnalysisSession (extend)

A single completed or aborted Vision AI session, owned by one user.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | **[existing]** PK |
| `userId` | UUID | **[existing]** owner; all reads scoped to this |
| `exerciseType` | String | **[existing]** stores `visionExerciseKey` (e.g. `squat`, `biceps_curl`) |
| `score` | Decimal? | **[existing]** final form score 0–100 |
| `repCount` | Int? | **[existing]** total valid reps (null for hold exercises) |
| `createdAt` | DateTime | **[existing]** session save time |
| `exerciseId` | UUID? | **[add]** optional FK to `Exercise` catalog (nullable match) |
| `trackingMode` | String | **[add]** `reps` \| `hold` |
| `holdSeconds` | Int? | **[add]** hold duration for plank (null for rep exercises) |
| `durationSeconds` | Int | **[add]** total active session seconds |
| `aborted` | Boolean | **[add]** default false; true if ended early / tracking failed |
| `lowConfidence` | Boolean | **[add]** default false; true if results may be incomplete (FR-022) |

Relationships: `user` (many→one), `exercise` (many→one, optional), `errors` (one→many).

Indexes: `@@index([userId])`, `@@index([userId, createdAt])` for history ordering.

**Validation rules**:
- `exerciseType` MUST be one of the seven supported keys.
- `trackingMode = hold` ⇒ `holdSeconds` set, `repCount` null; `trackingMode = reps` ⇒ `repCount` ≥ 0, `holdSeconds` null.
- `score` ∈ [0, 100] when present.
- `durationSeconds` ≥ 0.

### 1.2 FormAnalysisError (extend)

A distinct form issue observed during a session (deduplicated to "top errors").

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | **[existing]** PK |
| `sessionId` | UUID | **[existing]** FK → FormAnalysisSession (cascade) |
| `errorCode` | String | **[existing]** stable cue code, e.g. `shallow_depth`, `knees_inward` |
| `severity` | String | **[existing]** `minor` \| `moderate` \| `major` |
| `detectedAt` | DateTime | **[existing]** first/last occurrence timestamp |
| `occurrences` | Int | **[add]** default 1; how many times observed (for ranking top errors) |

Relationships: `session` (many→one).

**Validation rules**:
- `errorCode` MUST belong to the session's exercise config.
- `severity` ∈ {`minor`, `moderate`, `major`}.
- Persist at most the top N (default 5) errors by `occurrences` then severity.

### 1.3 Exercise (existing, reused — no change required)

Vision links to the catalog via optional `exerciseId`. The seed guarantees the seven supported exercises exist so the Library can offer "Train with Vision AI".

### 1.4 User (existing, reused)

Reads `injuries` and `preferredLanguage` (voice/UI language, injury-conflict warning). No schema change.

---

## 2. Client-only runtime state ([client] — never persisted)

### 2.1 VisionExerciseConfig (static registry)

Per-exercise analyzer definition in `features/vision/engine/exercises/*`.

| Field | Type | Notes |
|-------|------|-------|
| `key` | string | `squat` \| `biceps_curl` \| `push_up` \| `deadlift` \| `lunge` \| `plank` \| `jumping_jacks` |
| `mode` | `'reps' \| 'hold'` | tracking mode |
| `requiredLandmarks` | number[] | MediaPipe indices needed; drives confidence gating |
| `phases` | Phase[] | ordered states + transition predicates |
| `repCycle` | Phase[] | phase sequence that commits one rep |
| `rules` | FormRule[] | `{ code, severity, predicate }` |
| `cueCodes` | string[] | cue codes → localized messages in `vision` namespace |

### 2.2 PoseFrame

| Field | Type | Notes |
|-------|------|-------|
| `landmarks` | Landmark[33] | `{ x, y, z, visibility }` normalized |
| `timestamp` | number | frame time (ms) |
| `confidence` | number | min visibility across required landmarks |

### 2.3 VisionSessionState (Zustand `vision-session-store`)

| Field | Type | Notes |
|-------|------|-------|
| `status` | enum | `idle`\|`requesting`\|`denied`\|`unavailable`\|`ready`\|`active`\|`paused`\|`ended` |
| `exerciseKey` | string | selected exercise |
| `phase` | string | current state-machine phase |
| `reps` | number | committed reps |
| `holdSeconds` | number | accumulated hold time (plank) |
| `score` | number | running form score (starts 100) |
| `currentCue` | `{ code, severity } \| null` | active prioritized cue |
| `errorTally` | Record<code, {severity, occurrences}> | for summary |
| `muted` | boolean | voice guidance toggle |
| `startedAt` | number | active-start epoch ms |
| `lowConfidence` | boolean | any sustained low-confidence period |

Actions: `selectExercise`, `setStatus`, `applyFrameResult(reps/phase/cues)`, `commitRep`, `tickHold`, `raiseCue`, `toggleMute`, `end`, `reset`.

State transitions mirror R6 in `research.md`.

### 2.4 VisionSummary (client → API payload)

Derived from `VisionSessionState` on session end and sent to `POST /vision/sessions`. Shape defined in `contracts/vision-sessions.md`.

---

## 3. Entity relationship (persisted)

```text
User 1───∞ FormAnalysisSession 1───∞ FormAnalysisError
                     │
                     └──∞──1 Exercise (optional, nullable link)
```

## 4. Migration notes

- Single Prisma migration adds the **[add]** columns to `form_analysis_sessions` and `occurrences` to `form_analysis_errors`; all new columns are nullable or defaulted so existing rows remain valid.
- No destructive changes; no backfill required (tables are currently empty skeletons).
- Seed: ensure the seven supported exercises exist in `exercises` with bilingual names so catalog linkage + Library entry work.
