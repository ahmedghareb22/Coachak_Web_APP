# Contract: AI Verification Endpoints (`/api/v1/ai/*`)

**Feature**: `002-ai-intelligence-platform`

This milestone is **infrastructure, not UI**. These thin HTTP endpoints exist only to (a) prove
the mediated pipeline works end-to-end and (b) give later feature milestones (M4 dashboard, M8
coach chat) a stable contract to consume. Every endpoint delegates to `AiPipeline.generate`
(see `ai-pipeline.md`) — none contains prompt text or calls a model directly.

Owner: `api/src/ai/ai.controller.ts`. Base URL `/api/v1` (matches `API_SPEC.md` and Milestone 1
`contracts/api-client.md`). Auth is the skeleton from M1/M3; a resolvable `userId` is assumed.

---

## Success/error envelope

Reuses the Milestone 1 shape for cross-track consistency:

```jsonc
// success
{ "success": true, "data": { /* schema-validated payload */ } }

// error (from AiError via Nest exception filter)
{ "success": false, "error": { "code": "MODEL_UNAVAILABLE", "message": "…", "requestId": "…" } }
```

Raw provider errors and sensitive content are never included (FR-011/FR-025).

---

## Endpoints

### POST `/api/v1/ai/recommendations`

Generate a context-aware recommendation (US4).

Request:

```json
{ "type": "workout", "situation": "user skipped 2 sessions this week" }
```

- `type` ∈ `workout | nutrition | recovery | hydration | sleep` (required).
- `situation` (optional) — free text used for memory relevance + prompt.

Response `data`: a **Recommendation** (`contracts/output-schemas.md`) — `recommendation`,
`reason` (references the user's context), `suggestedAction`.

`requestType` → `recommendation.<type>`.

### GET `/api/v1/ai/daily-plan?date=YYYY-MM-DD`

Generate an adaptive daily plan (US5). `date` optional (defaults to today).

Response `data`: a **DailyPlan** (workout, meals, hydration, recovery, tasks).

`requestType` → `plan.daily`.

> Aligns with `API_SPEC.md`'s `/ai/daily-plan`. The legacy `{steps,protein,sleep}` example there
> is superseded by the richer, schema-validated `DailyPlan` (documented as an evolution).

### GET `/api/v1/ai/weekly-plan?weekOf=YYYY-MM-DD`

Generate an adaptive weekly plan (US5). Response `data`: a **WeeklyPlan** (7 consistent days).

`requestType` → `plan.weekly`.

### Memory management (US3 — internal/admin surface)

Support the memory lifecycle and privacy guarantees. These may be internal-only in this
milestone (no public UI):

- `POST /api/v1/ai/memory` — store a durable fact `{ summary }` for the user (embeds + persists).
- `GET  /api/v1/ai/memory?situation=…` — retrieve top-k relevant `MemoryItem[]` (<100ms).
- `DELETE /api/v1/ai/memory` — delete **all** memory for the user (SC-009).

---

## Out of scope for these endpoints

- `POST /ai/chat` (conversational coach) — the pipeline supports it, but the chat feature/UI is
  **Milestone 8**. Not implemented here beyond pipeline readiness.
- Any rendering, localization of surrounding UI, or design-system work — belongs to the feature
  milestones that consume this platform.

---

## Conformance checks (used by integration tests)

| Check | Endpoint(s) | Requirement |
|-------|-------------|-------------|
| Response validates against its schema | all | SC-002 |
| Two different user contexts → different recommendations | recommendations | SC-005 |
| Works with `AI_MODEL_PROVIDER=stub` (no network) | all | SC-003, SC-008 |
| Switching provider changes served `model` with no code change | all | SC-003 |
| Provider forced-down → typed error envelope, no raw leak | all | SC-007 |
| Every call writes an `ai_request_logs` row | all | SC-006 |
| `DELETE /ai/memory` removes all rows for the user | memory | SC-009 |
