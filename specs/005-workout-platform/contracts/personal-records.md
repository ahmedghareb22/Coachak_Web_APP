# Contract: Personal Records API

Personal records are **written** during set save (`POST /workouts/:id/sets`) and **read** via the list endpoint below. All responses use the standard envelope. Auth required.

Base path: `/api/v1`

---

## GET /personal-records

Browse all current personal records for the authenticated user.

### Query params

| Param | Type | Description |
|-------|------|-------------|
| `exerciseId` | string | Optional filter to one exercise |

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "exerciseId": "uuid",
        "exerciseName": "Bench Press",
        "records": [
          {
            "metric": "max_weight",
            "value": 80,
            "unit": "kg",
            "achievedAt": "2026-07-03T14:00:00.000Z"
          },
          {
            "metric": "max_reps",
            "value": 12,
            "unit": "reps",
            "achievedAt": "2026-06-28T10:00:00.000Z"
          },
          {
            "metric": "max_set_volume",
            "value": 800,
            "unit": "kg",
            "achievedAt": "2026-07-03T14:00:00.000Z"
          }
        ]
      }
    ]
  }
}
```

Grouped by exercise. Exercises with no records are omitted.

### Empty behavior

User with no records: `{ "items": [] }` — frontend shows instructive empty state.

---

## Metric definitions

| Metric | Unit | Rule |
|--------|------|------|
| `max_weight` | kg | Highest weight in any single set |
| `max_reps` | reps | Highest rep count in any single set |
| `max_set_volume` | kg | Highest `reps × weight` for a single set |

---

## In-session PR payload

When a set strictly beats a prior record, `POST /workouts/:id/sets` includes:

```json
"newPersonalRecords": [
  {
    "metric": "max_weight",
    "value": 80,
    "previousValue": 75
  }
]
```

**First set for an exercise**: records are created silently (`previousValue: null`); `newPersonalRecords` is empty — no erroneous celebration (FR acceptance scenario 3).

**Tie**: `newPersonalRecords` is empty (FR acceptance scenario 4).

---

## Errors

| Status | Code | When |
|--------|------|------|
| 401 | UNAUTHORIZED | Missing/expired token |

No public write endpoint — PRs are system-managed on set save only.
