# Phase 1 Data Model: Dashboard & User Home

The Dashboard is primarily a **read/aggregate** surface. Most entities are *derived* (computed per request from existing tables) and are not newly persisted. Only **Notification** is a new persisted entity.

## Persisted entities

### Notification (NEW)

A user-directed in-app message shown in the Notifications Center.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | Primary key |
| `userId` | UUID | FK → `User.id`, `onDelete: Cascade` |
| `type` | string | e.g., `plan_update`, `reminder`, `achievement`, `system` |
| `title` | string | Short headline (i18n handled by content authoring / keys) |
| `body` | string? | Optional longer text |
| `readAt` | DateTime? | Null = unread; set when marked read |
| `createdAt` | DateTime | Default `now()`; list ordered by this desc |

**Prisma model (to add to `api/prisma/schema.prisma`)**:

```prisma
model Notification {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  type      String
  title     String
  body      String?
  readAt    DateTime? @map("read_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt], map: "idx_notifications_user_created")
  @@map("notifications")
}
```

Plus a relation on `User`:

```prisma
notifications Notification[]
```

**Validation / rules**:
- `type` must be one of the known enum values (validated at the service boundary with Zod/class-validator).
- A notification is only ever visible to its owning `userId` (enforced in the service via the authenticated user id, never a client-supplied id) — supports FR-026.
- Marking read sets `readAt = now()` only if currently null (idempotent).

**State transitions**: `unread (readAt = null)` → `read (readAt = timestamp)`. No un-read transition in this milestone.

### Reused tables (no schema change)

`User`, `Workout`, `NutritionLog`, `RecoveryScore`, `Habit` are read as-is. Relevant fields:
- `User`: `fullName`, `preferredLanguage`, `goal`, `activityLevel`, `age`, `gender`, `heightCm`, `weightKg`, `workoutDays`, `onboardingCompletedAt`.
- `NutritionLog`: `calories`, `protein`, `createdAt` (summed for "today").
- `Workout`: `createdAt` (counted for "today"/"this week"; streak).
- `RecoveryScore`: `score`, `createdAt` (latest + trend).
- `Habit`: `habitType`, `targetValue` (hydration target).

## Derived entities (computed per request — not persisted)

### DashboardSummary

Returned by `GET /dashboard/summary`. Assembled by `dashboard.service.ts`.

```
DashboardSummary {
  greeting: {
    name: string | null            // User.fullName
    partOfDay: "morning" | "afternoon" | "evening"  // from server time in user tz
  }
  calories: MetricProgress          // consumed today vs. target
  protein:  MetricProgress          // grams today vs. target
  workouts: {
    completedToday: number
    completedThisWeek: number
    weeklyTarget: number            // from workoutDays length (default 3)
    known: boolean
  }
  recovery: {
    latestScore: number | null      // 0..100
    trend: "up" | "down" | "flat" | null
    known: boolean
  }
  weeklyGoal: MetricProgress        // training days completed vs. weeklyTarget this week
  streak: {
    currentDays: number
    known: boolean
  }
  generatedAt: string               // ISO timestamp
}

MetricProgress {
  current: number
  target: number | null             // null → widget shows empty/instructive state
  unit: string                      // "kcal" | "g" | "days" | ...
  known: boolean                    // false → empty state
}
```

Validation: shape validated by `dashboard-summary.schema.ts` (Zod) before returning. All numeric values non-negative. `known: false` drives the widget empty state (FR-005).

### TodaysPlan (from AI layer — existing `DailyPlanSchema`)

Consumed from `GET /ai/daily-plan`. Fields already defined in `api/src/ai/schemas/plan.schema.ts`: `date`, `workout {title, focus, items[]} | null`, `meals[]`, `hydration {targetMl}`, `recovery {sleepTarget, notes}`, `tasks[]`. No change.

### AiRecommendation (from AI layer — existing `RecommendationSchema`)

Consumed from `POST /ai/recommendations`. Fields already defined in `api/src/ai/schemas/recommendation.schema.ts`: `type`, `recommendation`, `reason`, `suggestedAction`, `confidence?`. No change.

## Entity relationships

```
User 1───* Workout
User 1───* NutritionLog
User 1───* RecoveryScore
User 1───* Habit
User 1───* Notification            (NEW)

DashboardSummary  ── derived from ──> {User, Workout, NutritionLog, RecoveryScore, Habit}
TodaysPlan        ── derived from ──> AI Intelligence Layer (Context + Planner)
AiRecommendation  ── derived from ──> AI Intelligence Layer (Context + Recommendation engine)
```

## Migration

One additive migration: create `notifications` table + FK + index. No changes to existing tables (only a new relation field on `User`, which does not alter the `users` table). Backwards compatible; no data backfill required.
