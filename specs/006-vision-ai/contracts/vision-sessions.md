# Contract: Vision AI Sessions API

All responses use the standard API envelope `{ "success": true, "data": <payload> }`. All endpoints require authentication. Data is scoped to the authenticated user only — a user can never read another user's sessions.

Base path: `/api/v1`

**Privacy**: No video, image frames, or per-frame landmarks are ever sent to or stored by the API. Only the summary payload below is persisted.

---

## POST /vision/sessions

Persist a completed (or aborted) Vision AI session summary.

### Request body

```json
{
  "exerciseKey": "squat",
  "trackingMode": "reps",
  "repCount": 20,
  "holdSeconds": null,
  "score": 88,
  "durationSeconds": 145,
  "aborted": false,
  "lowConfidence": false,
  "topErrors": [
    { "code": "knees_inward", "severity": "moderate", "occurrences": 4 },
    { "code": "shallow_depth", "severity": "minor", "occurrences": 2 }
  ]
}
```

| Field | Required | Rules |
|-------|----------|-------|
| `exerciseKey` | yes | one of `squat`,`biceps_curl`,`push_up`,`deadlift`,`lunge`,`plank`,`jumping_jacks` |
| `trackingMode` | yes | `reps` \| `hold` |
| `repCount` | conditional | required when `trackingMode = reps` (≥ 0); MUST be null/omitted for `hold` |
| `holdSeconds` | conditional | required when `trackingMode = hold` (≥ 0); MUST be null/omitted for `reps` |
| `score` | no | integer 0–100 |
| `durationSeconds` | yes | integer ≥ 0 |
| `aborted` | no | default false |
| `lowConfidence` | no | default false |
| `topErrors` | no | array (max 5); each `{ code, severity(minor\|moderate\|major), occurrences≥1 }` |

Validation is enforced with Zod (`create-vision-session.schema.ts`). Invalid combinations (e.g. `reps` + `holdSeconds`) → `422 VALIDATION_ERROR`.

### Response `201 Created`

```json
{
  "success": true,
  "data": {
    "session": {
      "id": "uuid",
      "exerciseKey": "squat",
      "exerciseId": "uuid-or-null",
      "trackingMode": "reps",
      "repCount": 20,
      "holdSeconds": null,
      "score": 88,
      "durationSeconds": 145,
      "aborted": false,
      "lowConfidence": false,
      "topErrors": [
        { "code": "knees_inward", "severity": "moderate", "occurrences": 4 }
      ],
      "createdAt": "2026-07-08T00:12:00.000Z"
    }
  }
}
```

### Errors

| Status | Code | When |
|--------|------|------|
| 401 | `UNAUTHORIZED` | missing/invalid token |
| 422 | `VALIDATION_ERROR` | body fails schema / mode-field mismatch / unsupported `exerciseKey` |

---

## GET /vision/sessions

List the authenticated user's Vision AI sessions, newest first.

### Query parameters

| Param | Default | Notes |
|-------|---------|-------|
| `page` | 1 | 1-indexed |
| `pageSize` | 20 | max 50 |
| `exerciseKey` | — | optional filter |

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "exerciseKey": "plank",
        "trackingMode": "hold",
        "repCount": null,
        "holdSeconds": 62,
        "score": 91,
        "durationSeconds": 70,
        "aborted": false,
        "lowConfidence": false,
        "createdAt": "2026-07-08T00:12:00.000Z"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

Empty history → `items: []`, `total: 0` (client renders the instructive empty state).

---

## GET /vision/sessions/:id

Fetch a single session (with `topErrors`) owned by the user.

### Response `200 OK`

Same shape as the `session` object in `POST` (includes `topErrors` and `exerciseId`).

### Errors

| Status | Code | When |
|--------|------|------|
| 401 | `UNAUTHORIZED` | missing/invalid token |
| 404 | `NOT_FOUND` | id does not exist **or** belongs to another user (no ownership leak) |

---

## Notes

- Ordering: `createdAt DESC` (backed by `@@index([userId, createdAt])`).
- `topErrors` are stored as `FormAnalysisError` rows and returned sorted by `occurrences DESC, severity DESC`.
- The API never computes reps/score — those are produced client-side and submitted; the API validates and stores.
