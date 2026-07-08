# Contract: Workout Sessions & History API

All responses use the standard API envelope `{ "success": true, "data": <payload> }`. All endpoints require authentication. Data is scoped to the authenticated user only.

Base path: `/api/v1`

---

## GET /workouts/active

Returns the user's current in-progress workout, if any.

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "workout": {
      "id": "uuid",
      "workoutName": "Push Day",
      "status": "in_progress",
      "startedAt": "2026-07-05T10:00:00.000Z",
      "totalVolume": 1200,
      "exercises": []
    }
  }
}
```

When no active session: `{ "workout": null }`.

**Stale handling**: Sessions in `in_progress` for > 24h are auto-marked `abandoned` before this response; client may show a notice.

---

## POST /workouts

Start a new workout session.

### Request body

```json
{
  "workoutName": "Push Day",
  "templateId": "uuid",
  "exerciseIds": ["uuid", "uuid"],
  "force": false
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `workoutName` | no | Display name; default from template or "Workout" |
| `templateId` | no | Pre-load exercises from template |
| `exerciseIds` | no | Ordered exercises for blank/custom session |
| `force` | no | If true, abandon existing in-progress session first |

At least one of `templateId` or `exerciseIds` may be omitted for a fully blank session (user adds exercises during session).

### Response `201 Created`

Returns `WorkoutSessionView` (see [data-model.md](../data-model.md)).

### Errors

| Status | Code | When |
|--------|------|------|
| 409 | ACTIVE_SESSION_EXISTS | Another in-progress workout exists and `force` is false. Body includes `{ activeWorkoutId }`. |
| 404 | NOT_FOUND | Invalid `templateId` or exercise id |

---

## GET /workouts/:id

Full session detail (in-progress or completed).

### Response `200 OK`

`WorkoutSessionView` with nested exercises and sets, ordered by `setOrder`.

### Errors

| Status | Code | When |
|--------|------|------|
| 404 | NOT_FOUND | Workout not found or not owned by user |

---

## POST /workouts/:id/sets

Log a set during an active session.

### Request body

```json
{
  "exerciseId": "uuid",
  "reps": 10,
  "weight": 50,
  "notes": "felt strong"
}
```

| Field | Required | Validation |
|-------|----------|------------|
| `exerciseId` | yes | Must exist in catalog |
| `reps` | yes | Integer ≥ 1 |
| `weight` | no | Decimal ≥ 0; default 0 (bodyweight) |
| `notes` | no | Max 500 chars |

### Response `201 Created`

```json
{
  "success": true,
  "data": {
    "set": {
      "id": "uuid",
      "exerciseId": "uuid",
      "reps": 10,
      "weight": 50,
      "setOrder": 2
    },
    "newPersonalRecords": [
      {
        "metric": "max_weight",
        "value": 50,
        "previousValue": 45
      }
    ]
  }
}
```

`newPersonalRecords` is empty when no strict improvement (including first-set baseline).

Only allowed when workout `status = in_progress`.

---

## PATCH /workouts/:id/exercises

Add or reorder exercises during an active session.

### Request body

```json
{
  "addExerciseIds": ["uuid"],
  "removeExerciseIds": ["uuid"],
  "order": ["uuid", "uuid"]
}
```

All fields optional. Removing an exercise does not delete already-logged sets (they remain in history for that session).

### Response `200 OK`

Updated `WorkoutSessionView`.

---

## POST /workouts/:id/complete

Finish a session.

### Request body

```json
{
  "workoutName": "Push Day"
}
```

Optional name override.

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "durationMinutes": 45,
    "exerciseCount": 3,
    "setCount": 12,
    "totalVolume": 5400,
    "caloriesBurned": 320,
    "personalRecordsAchieved": 2
  }
}
```

Sets `status = completed`, `completedAt = now()`, computes duration and aggregates.

---

## POST /workouts/:id/abandon

Discard an in-progress session.

### Response `200 OK`

```json
{
  "success": true,
  "data": { "id": "uuid", "status": "abandoned" }
}
```

Logged sets remain in DB but session excluded from history list (FR-016 resume/discard semantics).

---

## GET /workouts

Paginated workout history (completed sessions only).

### Query params

| Param | Type | Default |
|-------|------|---------|
| `page` | number | 1 |
| `pageSize` | number | 20 |

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "workoutName": "Push Day",
        "completedAt": "2026-07-04T18:30:00.000Z",
        "durationMinutes": 45,
        "setCount": 12,
        "totalVolume": 5400,
        "exerciseCount": 3
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

Ordered by `completedAt` descending (newest first).

---

## Dashboard integration

Completed workouts from this API feed:
- `GET /dashboard/summary` → `workouts.completedToday`, `completedThisWeek`, streak
- AI context `workout.source.ts` → recent history

After schema migration, dashboard queries MUST filter `status = completed`.
