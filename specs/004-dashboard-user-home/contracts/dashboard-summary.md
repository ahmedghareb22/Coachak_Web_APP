# Contract: Dashboard Summary API

All responses use the standard API envelope `{ "success": true, "data": <payload> }` (unwrapped client-side by the existing axios interceptor). All endpoints require a valid access token (Bearer). Only the authenticated user's own data is returned.

Base path: `/api/v1`

---

## GET /dashboard/summary

Returns the fast, database-derived summary for all non-AI widgets in a single round trip. Performs **no** AI model calls.

### Request

- Method: `GET`
- Auth: required (Bearer access token)
- Query params: none (day/week computed server-side in the app timezone)

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "greeting": { "name": "Rich", "partOfDay": "morning" },
    "calories": { "current": 1200, "target": 2200, "unit": "kcal", "known": true },
    "protein":  { "current": 90,   "target": 150,  "unit": "g",    "known": true },
    "workouts": {
      "completedToday": 1,
      "completedThisWeek": 3,
      "weeklyTarget": 4,
      "known": true
    },
    "recovery": { "latestScore": 78, "trend": "up", "known": true },
    "weeklyGoal": { "current": 3, "target": 4, "unit": "days", "known": true },
    "streak": { "currentDays": 5, "known": true },
    "generatedAt": "2026-07-05T05:00:00.000Z"
  }
}
```

### Empty-data behavior

For a brand-new onboarded user with no logged data, numeric metrics return `current: 0` and `known: false` (and `target` may be `null` if profile inputs are insufficient). The frontend renders an instructive empty state per widget — never an error. Example:

```json
{
  "calories": { "current": 0, "target": 2200, "unit": "kcal", "known": false },
  "recovery": { "latestScore": null, "trend": null, "known": false },
  "streak":   { "currentDays": 0, "known": false }
}
```

### Errors

| Status | Code | When |
|--------|------|------|
| 401 | UNAUTHORIZED | Missing/expired token (client auto-refresh then retry) |
| 500 | SERVER | Unexpected aggregation failure |

### Performance

- p95 < 300ms (DB aggregates over the user's recent rows; indexed by `userId`).

---

## Today's Plan & Recommendation (existing AI endpoints — reused, not changed)

These are consumed by dedicated frontend queries so their latency never blocks the summary widgets.

### GET /ai/daily-plan?date=YYYY-MM-DD

Returns `DailyPlanSchema` (see `api/src/ai/schemas/plan.schema.ts`): `date`, `workout|null`, `meals[]`, `hydration.targetMl`, `recovery`, `tasks[]`. Used by the Today's Plan widget (FR-007, FR-008).

### POST /ai/recommendations

Body: `{ "type": "workout" | "nutrition" | "recovery" | "hydration" | "sleep" | ... , "situation"?: string }`
Returns `RecommendationSchema`: `recommendation`, `reason`, `suggestedAction`, `confidence?`. Used by the AI Recommendation widget (FR-019–FR-022).

**Resilience contract**: If either AI endpoint is slow or returns an error, the corresponding widget shows its own loading/fallback state; the rest of the Dashboard (summary widgets + notifications) remains fully functional (SC-007).
