# Contract: Exercise Library API

All responses use the standard API envelope `{ "success": true, "data": <payload> }` (unwrapped client-side by the existing axios interceptor). Authenticated endpoints require a valid access token (Bearer). Catalog endpoints are available to any signed-in user.

Base path: `/api/v1`

---

## GET /exercises

Paginated, searchable exercise catalog with optional filters.

### Request

- Method: `GET`
- Auth: required
- Query params:

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | string | — | Case-insensitive match on localized name |
| `category` | string | — | Exact category filter |
| `muscleGroup` | string | — | Exact muscle group filter |
| `difficulty` | string | — | `beginner` \| `intermediate` \| `advanced` |
| `favoritesOnly` | boolean | `false` | When true, return only user's favorites |
| `page` | number | `1` | 1-based page |
| `pageSize` | number | `20` | Max 50 |

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "Squat",
        "category": "strength",
        "muscleGroup": "legs",
        "difficulty": "intermediate",
        "isFavorite": false,
        "equipmentWarning": false
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

**Localization**: `name` (and detail fields on other endpoints) resolve from `User.preferredLanguage` → `Accept-Language` → `en`.

### Empty / error behavior

- No matches: `items: []`, `total: 0` — frontend shows instructive empty state (FR-005).
- Server error: `500` — frontend shows retryable error state.

### Performance

- p95 < 1s for catalogs up to 500 exercises with filters (SC-005).

---

## GET /exercises/:id

Exercise detail for library drill-down.

### Request

- Method: `GET`
- Auth: required

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Squat",
    "category": "strength",
    "muscleGroup": "legs",
    "targetedMuscles": ["quads", "glutes"],
    "difficulty": "intermediate",
    "instructions": "Stand with feet shoulder-width apart...",
    "commonMistakes": "Knees caving inward...",
    "equipment": ["barbell"],
    "mediaUrl": "https://cdn.example.com/squat.mp4",
    "isFavorite": true,
    "equipmentWarning": false,
    "injuryWarning": false
  }
}
```

### Errors

| Status | Code | When |
|--------|------|------|
| 404 | NOT_FOUND | Unknown exercise id |
| 401 | UNAUTHORIZED | Missing/expired token |

---

## POST /exercises/:id/favorite

Add exercise to user's favorites.

### Request

- Method: `POST`
- Auth: required
- Body: none

### Response `201 Created`

```json
{
  "success": true,
  "data": { "exerciseId": "uuid", "favorited": true }
}
```

Idempotent: if already favorited, returns `200` with `favorited: true`.

---

## DELETE /exercises/:id/favorite

Remove exercise from favorites.

### Request

- Method: `DELETE`
- Auth: required

### Response `200 OK`

```json
{
  "success": true,
  "data": { "exerciseId": "uuid", "favorited": false }
}
```

See also: [favorites.md](./favorites.md) for filter integration.
