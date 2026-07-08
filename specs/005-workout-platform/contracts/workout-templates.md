# Contract: Workout Templates & Weekly Schedule API

All responses use the standard API envelope `{ "success": true, "data": <payload> }`. All endpoints require authentication. Templates and schedule entries are user-scoped.

Base path: `/api/v1`

---

## GET /workout-templates

List the authenticated user's templates.

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "Push Day",
        "exerciseCount": 5,
        "updatedAt": "2026-07-01T12:00:00.000Z"
      }
    ]
  }
}
```

---

## POST /workout-templates

Create a template.

### Request body

```json
{
  "name": "Push Day",
  "items": [
    {
      "exerciseId": "uuid",
      "sortOrder": 0,
      "defaultSets": 3,
      "defaultReps": 10,
      "defaultWeight": 40
    }
  ]
}
```

### Response `201 Created`

Full template with resolved exercise names (localized).

---

## GET /workout-templates/:id

Template detail for edit/start flows.

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Push Day",
    "items": [
      {
        "id": "uuid",
        "exerciseId": "uuid",
        "exerciseName": "Bench Press",
        "sortOrder": 0,
        "defaultSets": 3,
        "defaultReps": 10,
        "defaultWeight": 40,
        "exerciseAvailable": true
      }
    ]
  }
}
```

`exerciseAvailable: false` when catalog exercise was removed — UI shows substitution prompt (FR-027).

---

## PATCH /workout-templates/:id

Update name and/or items (full replace of items when `items` provided).

### Response `200 OK`

Updated template detail.

---

## POST /workout-templates/:id/duplicate

Clone template with suffix `" (Copy)"` on name.

### Response `201 Created`

New template detail.

---

## DELETE /workout-templates/:id

Delete template. Schedule entries referencing it set `templateId` to null.

### Response `200 OK`

```json
{
  "success": true,
  "data": { "deleted": true }
}
```

---

## GET /workout-schedule

Weekly schedule for the authenticated user.

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "workoutDays": ["sun", "tue", "thu"],
    "entries": [
      {
        "weekday": "sun",
        "templateId": "uuid",
        "templateName": "Push Day",
        "isWorkoutDay": true
      },
      {
        "weekday": "mon",
        "templateId": null,
        "templateName": null,
        "isWorkoutDay": false
      }
    ]
  }
}
```

`workoutDays` from user profile (onboarding). `isWorkoutDay` derived for UI highlighting.

---

## PUT /workout-schedule/:weekday

Assign or clear a template for a weekday.

### Request body

```json
{
  "templateId": "uuid"
}
```

Pass `null` to clear assignment.

### Params

- `weekday`: `sun` | `mon` | `tue` | `wed` | `thu` | `fri` | `sat`

### Response `200 OK`

Updated schedule entry for that weekday.

### Errors

| Status | Code | When |
|--------|------|------|
| 404 | NOT_FOUND | Template not owned by user |
| 400 | VALIDATION | Invalid weekday code |

---

## Start from schedule

Starting a planned workout uses `POST /workouts` with `{ "templateId": "..." }` — see [workouts-sessions.md](./workouts-sessions.md). No separate schedule-start endpoint.
