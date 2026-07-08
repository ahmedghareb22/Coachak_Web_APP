# Contract: Notifications API

All responses use the standard envelope `{ "success": true, "data": <payload> }`. All endpoints require a valid access token. A user can only read/modify their own notifications; the owning `userId` is taken from the authenticated session, never from the client.

Base path: `/api/v1`

---

## GET /notifications

List the user's notifications, newest-first, with the unread count for the indicator.

### Request

- Method: `GET`
- Auth: required
- Query params (optional): `limit` (default 20, max 50), `cursor` (ISO `createdAt` for pagination)

### Response `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "b0c1...",
        "type": "achievement",
        "title": "5-day streak!",
        "body": "You've trained 5 days in a row. Keep it up.",
        "readAt": null,
        "createdAt": "2026-07-05T04:30:00.000Z"
      }
    ],
    "unreadCount": 1,
    "nextCursor": null
  }
}
```

### Empty behavior

```json
{ "success": true, "data": { "items": [], "unreadCount": 0, "nextCursor": null } }
```

Frontend shows an instructive empty state (FR-024).

---

## PATCH /notifications/:id/read

Mark a single notification as read (idempotent — sets `readAt` only if currently null).

### Response `200 OK`

```json
{ "success": true, "data": { "id": "b0c1...", "readAt": "2026-07-05T05:01:00.000Z" } }
```

### Errors

| Status | Code | When |
|--------|------|------|
| 401 | UNAUTHORIZED | Missing/expired token |
| 404 | NOT_FOUND | Notification does not exist or does not belong to the user |

---

## POST /notifications/read-all

Mark all of the user's unread notifications as read.

### Response `200 OK`

```json
{ "success": true, "data": { "updated": 3 } }
```

---

## Client behavior

- `GET /notifications` populates the Notifications Center and the unread indicator (FR-023).
- After `PATCH .../read` or `POST .../read-all`, the frontend invalidates the `['notifications']` query so the unread indicator updates (FR-024, acceptance scenario 3).
- Notifications list is ordered by `createdAt` desc; read/unread distinguished by `readAt` presence.
