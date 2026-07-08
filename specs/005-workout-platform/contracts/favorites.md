# Contract: Exercise Favorites

Favorites are a lightweight user-to-exercise bookmark. Toggle endpoints live on the exercises module; filtering is integrated into the library list.

Base path: `/api/v1`

See [exercises.md](./exercises.md) for:

- `POST /exercises/:id/favorite` — add favorite
- `DELETE /exercises/:id/favorite` — remove favorite
- `GET /exercises?favoritesOnly=true` — library filter

---

## Data model

Composite key `(userId, exerciseId)` in `favorite_exercises`. Cascade delete when user or exercise is removed.

---

## Frontend behavior

| Action | Expected UX |
|--------|-------------|
| Toggle on detail/card | Immediate optimistic UI; rollback on API failure |
| Filter library to favorites | `favoritesOnly=true`; empty → instructive empty state |
| Persist across sessions | Server-backed; refetch on login |

---

## Authorization

Users may only favorite/unfavorite for themselves. Exercise must exist in catalog (`404` if not).

---

## Errors

| Status | Code | When |
|--------|------|------|
| 404 | NOT_FOUND | Unknown exercise |
| 401 | UNAUTHORIZED | Not signed in |
