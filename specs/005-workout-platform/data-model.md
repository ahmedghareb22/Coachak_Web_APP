# Phase 1 Data Model: Workout Platform

This milestone **extends** three existing tables and **adds** five new persisted entities. All user-owned data is scoped by `userId` from the authenticated session.

## Schema changes overview

| Entity | Change |
|--------|--------|
| `Exercise` | Extended (bilingual content, media, equipment, muscles) |
| `Workout` | Extended (lifecycle status, timestamps, template link) |
| `WorkoutSet` | Extended (optional `notes`) |
| `WorkoutTemplate` | **NEW** |
| `WorkoutTemplateItem` | **NEW** |
| `WeeklyScheduleEntry` | **NEW** |
| `PersonalRecord` | **NEW** |
| `FavoriteExercise` | **NEW** |

---

## Extended entities

### Exercise (EXTENDED)

Shared catalog movement. Admin/seed managed; not user-created in this milestone.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK (existing) |
| `name` | string? | English display name |
| `nameAr` | string? | Arabic display name |
| `category` | string? | e.g. `strength`, `cardio`, `mobility` |
| `muscleGroup` | string? | Primary muscle group |
| `targetedMuscles` | string[] | Additional muscles (Postgres text array) |
| `difficulty` | string? | `beginner` \| `intermediate` \| `advanced` |
| `instructions` | string? | English instructions |
| `instructionsAr` | string? | Arabic instructions |
| `commonMistakes` | string? | English common mistakes |
| `commonMistakesAr` | string? | Arabic common mistakes |
| `equipment` | string[] | Required equipment tags (matches onboarding codes) |
| `mediaUrl` | string? | Optional demo image/video URL |

**Validation**:
- `difficulty` enum-validated at service boundary.
- List/search returns localized fields based on user language; both languages stored in DB.

**Relations**: `sets WorkoutSet[]`, `templateItems WorkoutTemplateItem[]`, `personalRecords PersonalRecord[]`, `favorites FavoriteExercise[]`

---

### Workout (EXTENDED)

A user's training session (in-progress or completed).

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK (existing) |
| `userId` | UUID | FK → User |
| `workoutName` | string? | User-visible name |
| `status` | enum | `in_progress` \| `completed` \| `abandoned` (default `in_progress`) |
| `startedAt` | DateTime | Default `now()` |
| `completedAt` | DateTime? | Set on completion |
| `durationMinutes` | int? | Computed on complete (existing field) |
| `caloriesBurned` | int? | Optional estimate on complete (existing) |
| `templateId` | UUID? | FK → WorkoutTemplate (nullable) |
| `createdAt` | DateTime | Existing; kept for backward compat |

**State transitions**:

```text
[create] → in_progress
in_progress → completed   (user finishes; sets completedAt)
in_progress → abandoned   (user discards, force-new, or stale auto-abandon)
completed/abandoned → (terminal)
```

**Rules**:
- At most one `in_progress` workout per user (enforced in service + partial unique index).
- Dashboard/streak queries filter `status = completed`.
- Only owner can read/write (service enforces `userId`).

**Relations**: `user User`, `sets WorkoutSet[]`, `template WorkoutTemplate?`, `personalRecords PersonalRecord[]` (via source workout)

---

### WorkoutSet (EXTENDED)

One logged set within a session.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK (existing) |
| `workoutId` | UUID | FK → Workout |
| `exerciseId` | UUID? | FK → Exercise |
| `reps` | int? | Required on save (min 1) |
| `weight` | Decimal? | kg; 0 or null = bodyweight |
| `setOrder` | int? | 1-based order within exercise in session |
| `notes` | string? | Optional user note |

**Validation**:
- `reps` ≥ 1 when provided.
- `weight` ≥ 0 when provided.
- `setOrder` assigned by service if omitted (next order for exercise in workout).

---

## New entities

### WorkoutTemplate

User-owned reusable workout plan.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK |
| `userId` | UUID | FK → User, cascade delete |
| `name` | string | Template name |
| `createdAt` | DateTime | |
| `updatedAt` | DateTime | Auto-updated |

**Relations**: `user User`, `items WorkoutTemplateItem[]`, `workouts Workout[]`, `scheduleEntries WeeklyScheduleEntry[]`

---

### WorkoutTemplateItem

Ordered exercise entry within a template.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK |
| `templateId` | UUID | FK → WorkoutTemplate, cascade delete |
| `exerciseId` | UUID | FK → Exercise |
| `sortOrder` | int | 0-based display order |
| `defaultSets` | int? | Hint for session UI |
| `defaultReps` | int? | Hint for session UI |
| `defaultWeight` | Decimal? | Hint (kg) for session UI |

**Constraints**: `@@unique([templateId, sortOrder])`

---

### WeeklyScheduleEntry

Maps a weekday to a template for a user.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK |
| `userId` | UUID | FK → User, cascade delete |
| `weekday` | string | `sun` \| `mon` \| `tue` \| `wed` \| `thu` \| `fri` \| `sat` |
| `templateId` | UUID? | FK → WorkoutTemplate; null = rest/unassigned |

**Constraints**: `@@unique([userId, weekday])`

**Rules**: Schedule UI highlights days in user's `workoutDays` from onboarding; assigning template to a non-workout-day is allowed but shown as optional.

---

### PersonalRecord

User's best performance for an exercise on a defined metric.

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK |
| `userId` | UUID | FK → User, cascade delete |
| `exerciseId` | UUID | FK → Exercise |
| `metric` | enum | `max_weight` \| `max_reps` \| `max_set_volume` |
| `value` | Decimal | Record value (kg, count, or kg×reps) |
| `achievedAt` | DateTime | When record was set |
| `sourceWorkoutId` | UUID? | FK → Workout |
| `sourceSetId` | UUID? | FK → WorkoutSet |

**Constraints**: `@@unique([userId, exerciseId, metric])`

**Update rule**: On set save, if new value **>** stored value, update row and return `isNewRecord: true`. First record stores baseline without celebration flag.

---

### FavoriteExercise

User bookmark for an exercise.

| Field | Type | Notes |
|-------|------|-------|
| `userId` | UUID | FK → User, cascade delete |
| `exerciseId` | UUID | FK → Exercise, cascade delete |
| `createdAt` | DateTime | |

**Constraints**: `@@id([userId, exerciseId])`

---

## Prisma sketch (additive migration)

```prisma
enum WorkoutStatus {
  in_progress
  completed
  abandoned
}

enum PersonalRecordMetric {
  max_weight
  max_reps
  max_set_volume
}

// Exercise: add columns nameAr, instructionsAr, commonMistakes, commonMistakesAr,
// targetedMuscles String[], equipment String[], mediaUrl

// Workout: add status, startedAt, completedAt, templateId + relation

model WorkoutTemplate {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  name      String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user            User                  @relation(fields: [userId], references: [id], onDelete: Cascade)
  items           WorkoutTemplateItem[]
  workouts        Workout[]
  scheduleEntries WeeklyScheduleEntry[]

  @@index([userId], map: "idx_workout_templates_user")
  @@map("workout_templates")
}

model WorkoutTemplateItem {
  id            String   @id @default(uuid()) @db.Uuid
  templateId    String   @map("template_id") @db.Uuid
  exerciseId    String   @map("exercise_id") @db.Uuid
  sortOrder     Int      @map("sort_order")
  defaultSets   Int?     @map("default_sets")
  defaultReps   Int?     @map("default_reps")
  defaultWeight Decimal? @map("default_weight")

  template WorkoutTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)
  exercise Exercise        @relation(fields: [exerciseId], references: [id])

  @@unique([templateId, sortOrder], map: "uq_template_item_order")
  @@map("workout_template_items")
}

model WeeklyScheduleEntry {
  id         String  @id @default(uuid()) @db.Uuid
  userId     String  @map("user_id") @db.Uuid
  weekday    String
  templateId String? @map("template_id") @db.Uuid

  user     User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  template WorkoutTemplate? @relation(fields: [templateId], references: [id], onDelete: SetNull)

  @@unique([userId, weekday], map: "uq_schedule_user_weekday")
  @@map("weekly_schedule_entries")
}

model PersonalRecord {
  id              String               @id @default(uuid()) @db.Uuid
  userId          String               @map("user_id") @db.Uuid
  exerciseId      String               @map("exercise_id") @db.Uuid
  metric          PersonalRecordMetric
  value           Decimal
  achievedAt      DateTime             @map("achieved_at")
  sourceWorkoutId String?              @map("source_workout_id") @db.Uuid
  sourceSetId     String?              @map("source_set_id") @db.Uuid

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  exercise Exercise @relation(fields: [exerciseId], references: [id])

  @@unique([userId, exerciseId, metric], map: "uq_pr_user_exercise_metric")
  @@index([userId], map: "idx_personal_records_user")
  @@map("personal_records")
}

model FavoriteExercise {
  userId     String   @map("user_id") @db.Uuid
  exerciseId String   @map("exercise_id") @db.Uuid
  createdAt  DateTime @default(now()) @map("created_at")

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  exercise Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)

  @@id([userId, exerciseId])
  @@map("favorite_exercises")
}
```

**Migration backfill**: `UPDATE workouts SET status = 'completed', started_at = created_at, completed_at = created_at WHERE status IS NULL` (for existing seed rows).

**Partial unique index** (raw SQL in migration):

```sql
CREATE UNIQUE INDEX uq_workouts_user_active
ON workouts (user_id)
WHERE status = 'in_progress';
```

---

## Derived / API response shapes (not persisted)

### ExerciseListItem

Returned by `GET /exercises` (localized).

```typescript
{
  id: string;
  name: string;
  category: string | null;
  muscleGroup: string | null;
  difficulty: string | null;
  isFavorite: boolean;        // when authenticated
  equipmentWarning?: boolean; // optional flag vs user profile
}
```

### WorkoutSessionView

Returned by `GET /workouts/:id` and active session endpoints.

```typescript
{
  id: string;
  workoutName: string | null;
  status: 'in_progress' | 'completed' | 'abandoned';
  startedAt: string;
  completedAt: string | null;
  durationMinutes: number | null;
  totalVolume: number;
  exercises: Array<{
    exerciseId: string;
    name: string;
    sets: Array<{ id: string; reps: number; weight: number; setOrder: number }>;
    plannedDefaults?: { sets?: number; reps?: number; weight?: number };
  }>;
}
```

### SetSaveResult

Returned by `POST /workouts/:id/sets`.

```typescript
{
  set: { id: string; exerciseId: string; reps: number; weight: number; setOrder: number };
  newPersonalRecords: Array<{
    metric: 'max_weight' | 'max_reps' | 'max_set_volume';
    value: number;
    previousValue: number | null;
  }>;
}
```

### WorkoutSummary

Returned on `POST /workouts/:id/complete`.

```typescript
{
  id: string;
  durationMinutes: number;
  exerciseCount: number;
  setCount: number;
  totalVolume: number;
  caloriesBurned: number | null;
  personalRecordsAchieved: number;
}
```

---

## Entity relationships

```text
User 1───* Workout
User 1───* WorkoutTemplate
User 1───* WeeklyScheduleEntry
User 1───* PersonalRecord
User 1───* FavoriteExercise

Exercise 1───* WorkoutSet
Exercise 1───* WorkoutTemplateItem
Exercise 1───* PersonalRecord
Exercise 1───* FavoriteExercise

WorkoutTemplate 1───* WorkoutTemplateItem
WorkoutTemplate 1───* WeeklyScheduleEntry
WorkoutTemplate 1───* Workout (optional source)

Workout 1───* WorkoutSet
```

---

## Migration notes

1. Add enum types and new columns to `exercises`, `workouts`, `workout_sets`.
2. Create five new tables with FKs and indexes.
3. Backfill existing workouts to `completed`.
4. Add partial unique index for active sessions.
5. Expand seed: bilingual exercises, demo templates, schedule for `rich@coachak.test`, sample PRs.
6. Update `dashboard.service.ts` and `workout.source.ts` to filter completed workouts.

Backwards compatible for read paths once backfill runs; no breaking API changes to unimplemented endpoints.
