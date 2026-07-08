# Feature Specification: Vision AI

**Feature Branch**: `006-vision-ai`

**Created**: 2026-07-08

**Status**: Draft

**Input**: User description: "Read COACHAK_WEB_EXECUTION_PLAN.md and create a specification for MILESTONE 6: VISION AI"

## Overview

Vision AI turns Coachak into a real-time personal trainer that can watch a user's movement through their device camera, count repetitions, detect basic form issues, and provide clear coaching feedback during a workout. The feature focuses on safe, motivating, Arabic-first coaching for a fixed initial set of bodyweight and free-weight exercises.

This milestone builds on the Workout Platform from Milestone 5. A user can start a Vision AI session for a supported exercise, receive live visual and voice guidance, complete sets with automatic rep counting, and review a summary of their performance. Vision AI does not replace professional medical advice, does not diagnose injuries, and does not expand into broader AI chat or personalized plan generation (Milestone 8).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start a camera-coached exercise (Priority: P1)

A signed-in user chooses a supported exercise and starts a camera-guided training session. The system requests camera access, shows the user how to position themselves, confirms when their body is visible enough to begin, and starts tracking the selected exercise.

**Why this priority**: Without a reliable camera-start flow, none of the real-time coaching features can work. This is the first independent slice that proves Vision AI is usable.

**Independent Test**: Sign in, choose a supported exercise such as squat or push-up, start Vision AI, grant camera permission, stand in frame, and verify that the session reaches a ready-to-train state with clear Arabic and English instructions.

**Acceptance Scenarios**:

1. **Given** a signed-in user chooses a supported exercise, **When** they start Vision AI, **Then** they see a camera permission prompt and clear setup instructions before tracking begins.
2. **Given** camera permission is granted, **When** the user is fully visible, **Then** the system indicates they are ready to start and shows the selected exercise name.
3. **Given** the user's body is partially out of frame, **When** tracking cannot confidently begin, **Then** the system gives a clear repositioning instruction instead of starting incorrectly.
4. **Given** camera permission is denied or unavailable, **When** the user attempts to start, **Then** the system shows a friendly fallback explaining how to enable camera access and offers a non-camera workout option.

---

### User Story 2 - Count reps during supported exercises (Priority: P1)

A user performs a supported exercise while Vision AI tracks movement phases and automatically counts valid repetitions. The user sees the current rep count, set progress, and simple status indicators while training.

**Why this priority**: Rep counting is the core measurable value of Vision AI. A user should be able to complete a supported exercise without manually tapping after every rep.

**Independent Test**: Start a Vision AI session for one supported exercise, perform multiple repetitions, and verify the count increments only when the movement reaches the expected start and end positions.

**Acceptance Scenarios**:

1. **Given** a user is ready in frame, **When** they perform a valid repetition, **Then** the rep count increases by one.
2. **Given** a user makes a partial movement, **When** the movement does not reach the required range, **Then** the rep count does not increase and the user receives guidance to complete the range.
3. **Given** the selected exercise is plank, **When** the user holds the position, **Then** the system tracks hold duration instead of counting repetitions.
4. **Given** tracking confidence drops during a set, **When** the user moves out of frame, **Then** the system pauses counting and asks the user to return to frame.

---

### User Story 3 - Receive real-time form feedback (Priority: P1)

While exercising, a user receives simple, actionable feedback about movement quality, such as depth, posture, arm position, back alignment, or pace. Feedback is short enough to act on without overwhelming the session.

**Why this priority**: Form analysis is the personal-trainer value that differentiates Vision AI from a basic rep counter.

**Independent Test**: Perform supported exercises with both correct and intentionally flawed form and verify the system shows relevant, non-alarming cues that help the user adjust.

**Acceptance Scenarios**:

1. **Given** a user performs a squat without enough depth, **When** the system detects the issue, **Then** it gives a concise cue to go lower or improve depth.
2. **Given** a user performs a push-up with poor body alignment, **When** the system detects the issue, **Then** it gives a clear cue to keep the body straight.
3. **Given** multiple issues happen at once, **When** feedback is generated, **Then** the system prioritizes one high-impact cue at a time.
4. **Given** confidence is low, **When** the system cannot assess form reliably, **Then** it asks the user to improve camera framing rather than giving uncertain feedback.

---

### User Story 4 - Hear Arabic voice guidance (Priority: P2)

An Arabic-preference user receives spoken coaching cues during a Vision AI session. The voice guidance helps them adjust form, keep pace, and know when a set is complete without needing to constantly look at the screen.

**Why this priority**: Arabic-first coaching is core to Coachak's product promise and makes real-time training more accessible during movement.

**Independent Test**: Set the app language to Arabic, start a supported Vision AI exercise, trigger a rep count and form cue, and verify spoken Arabic guidance can be heard and can be muted.

**Acceptance Scenarios**:

1. **Given** an Arabic-preference user starts a session, **When** a coaching cue is needed, **Then** the cue is spoken in Arabic and displayed on screen.
2. **Given** a user prefers silence, **When** they mute voice guidance, **Then** visual guidance continues and no further voice cues play.
3. **Given** repeated form issues occur, **When** voice guidance is active, **Then** cues are rate-limited so the user is not overwhelmed.

---

### User Story 5 - Review a Vision AI workout summary (Priority: P2)

After finishing a Vision AI session, the user sees a summary with exercise name, reps or hold time, detected form highlights, key improvement cues, and completion time. Where applicable, the summary can be connected to the workout history from Milestone 5.

**Why this priority**: A summary turns real-time coaching into progress history and gives users something actionable after the session.

**Independent Test**: Complete a Vision AI session and verify the summary includes counted reps, duration, feedback highlights, and a clear next action.

**Acceptance Scenarios**:

1. **Given** a user completes a rep-based exercise, **When** the session ends, **Then** the summary shows total reps, sets, duration, and top feedback cues.
2. **Given** a user completes a hold exercise such as plank, **When** the session ends, **Then** the summary shows hold duration and stability-related feedback.
3. **Given** the user is signed in, **When** the summary is saved, **Then** it is available from the user's own workout history or Vision AI history surface.
4. **Given** a session ended because tracking failed, **When** a summary is shown, **Then** the summary clearly explains that some results may be incomplete.

---

### User Story 6 - Train with the initial supported exercise catalog (Priority: P3)

A user can access Vision AI for the first supported exercise set: squat, biceps curl, push-up, deadlift, lunge, plank, and jumping jacks. Exercises listed as future scope are visible only if intentionally marked as unavailable or coming later.

**Why this priority**: The initial catalog defines safe launch scope and prevents users from expecting unsupported tracking.

**Independent Test**: Open the Vision AI exercise selector and verify all launch exercises are available while future exercises are not startable.

**Acceptance Scenarios**:

1. **Given** a user opens Vision AI exercise selection, **When** launch exercises are shown, **Then** squat, biceps curl, push-up, deadlift, lunge, plank, and jumping jacks are available.
2. **Given** a future exercise such as bench press or pull-up exists in the broader exercise catalog, **When** it is not supported by Vision AI yet, **Then** the user sees a clear "coming later" or non-camera option instead of broken tracking.

### Edge Cases

- Camera permission is denied, revoked mid-session, unavailable, or blocked by the browser.
- The user is too close, too far, partially out of frame, or the lighting/background prevents reliable tracking.
- Multiple people are visible in the camera frame.
- The user switches tabs, locks the device, rotates the screen, or receives an interruption mid-set.
- The user chooses an unsupported exercise from the broader workout catalog.
- The user has a known injury from onboarding and chooses an exercise that may aggravate it.
- Voice guidance is unavailable, muted, or not supported by the user's device.
- The user is offline or the connection drops after the session begins.
- The user attempts to save a summary when no valid reps or hold duration were captured.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow signed-in users to start a Vision AI session from a supported exercise.
- **FR-002**: System MUST request camera access before showing a live camera coaching session.
- **FR-003**: System MUST provide a clear fallback when camera access is denied, unavailable, or interrupted.
- **FR-004**: System MUST show camera setup guidance that helps users position their body in frame before tracking starts.
- **FR-005**: System MUST detect whether the user is sufficiently visible before starting rep counting or hold tracking.
- **FR-006**: System MUST support the launch exercise set: squat, biceps curl, push-up, deadlift, lunge, plank, and jumping jacks.
- **FR-007**: System MUST prevent unsupported exercises from launching an active Vision AI tracking session.
- **FR-008**: System MUST count valid repetitions for rep-based supported exercises.
- **FR-009**: System MUST track hold duration for plank instead of counting reps.
- **FR-010**: System MUST avoid counting repetitions when movement is incomplete or tracking confidence is too low.
- **FR-011**: System MUST pause or suspend counting when the user is no longer reliably visible.
- **FR-012**: System MUST provide real-time form feedback for supported exercises using short, actionable cues.
- **FR-013**: System MUST prioritize one actionable form cue at a time when multiple possible issues are detected.
- **FR-014**: System MUST display feedback visually during the session.
- **FR-015**: System MUST provide Arabic voice guidance for Arabic-preference users.
- **FR-016**: System MUST allow users to mute and unmute voice guidance during a session.
- **FR-017**: System MUST rate-limit voice cues so repeated feedback does not overwhelm the user.
- **FR-018**: System MUST show rep count, set status, or hold duration during the active session.
- **FR-019**: System MUST let users end or cancel a Vision AI session without losing control of the app.
- **FR-020**: System MUST generate a session summary after a completed or stopped Vision AI session.
- **FR-021**: Summary MUST include exercise name, duration, counted reps or hold time, and key feedback highlights when available.
- **FR-022**: System MUST indicate when a summary is incomplete because tracking confidence was low or the session ended early.
- **FR-023**: System MUST associate saved Vision AI summaries with the signed-in user's own account only.
- **FR-024**: System MUST not expose camera frames, pose data, or summaries to other users.
- **FR-025**: System MUST respect existing app language direction and copy requirements in Arabic and English.
- **FR-026**: System MUST provide loading, empty, permission-denied, unsupported-exercise, low-confidence, and error states.
- **FR-027**: System MUST provide accessible controls for starting, pausing, muting, ending, and retrying the session.
- **FR-028**: System MUST show a safety disclaimer that Vision AI is coaching assistance, not medical diagnosis.
- **FR-029**: System MUST warn users when a selected exercise may conflict with known injury information from onboarding.
- **FR-030**: System MUST not require Vision AI to complete a normal workout session; users must retain non-camera workout options.

### Key Entities *(include if feature involves data)*

- **Vision Exercise Profile**: A supported exercise configuration, including display name, supported tracking mode (reps or hold), target movement phases, form cues, and supported languages.
- **Vision Session**: A user's active camera-coached session for one exercise, including start time, status, selected exercise, counted reps or hold duration, and current feedback state.
- **Vision Rep Event**: A detected valid or invalid movement attempt, including rep number, movement phase, confidence level, and optional feedback cue.
- **Form Cue**: A short coaching message tied to a specific exercise and form issue, displayed visually and optionally spoken.
- **Voice Guidance Preference**: Per-session user preference for spoken coaching, including muted/unmuted state and language.
- **Vision Summary**: Post-session result containing exercise, duration, rep or hold totals, feedback highlights, confidence notes, and ownership by the signed-in user.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of users who grant camera permission can reach the ready-to-train state for a supported exercise within 30 seconds.
- **SC-002**: For controlled manual validation of supported exercises, rep count is within plus/minus 1 rep for at least 85% of tested sets with clear camera framing.
- **SC-003**: When the user is partially out of frame, the system shows a repositioning instruction within 2 seconds instead of continuing to count confidently.
- **SC-004**: At least 90% of real-time form cues shown during validation are understandable and actionable without needing extra explanation.
- **SC-005**: Arabic voice guidance starts within 1 second of an eligible cue in at least 90% of validation attempts on supported devices.
- **SC-006**: Users can mute or unmute voice guidance in one action while a session is active.
- **SC-007**: A completed Vision AI session summary is shown within 3 seconds after the user ends the session.
- **SC-008**: 100% of saved Vision AI summaries are scoped to the signed-in user and are not visible from another account.
- **SC-009**: The seven launch exercises are available from the Vision AI exercise selector, and future exercises are clearly not startable.
- **SC-010**: Accessibility validation confirms all session controls are keyboard reachable and have readable labels in Arabic and English.

## Assumptions

- Users access Vision AI from a browser-capable device with a camera.
- Camera processing is intended for real-time coaching; normal workout logging remains available without camera access.
- The first release supports one active Vision AI exercise at a time rather than multi-exercise continuous camera circuits.
- The supported launch exercises are limited to squat, biceps curl, push-up, deadlift, lunge, plank, and jumping jacks.
- Bench press, shoulder press, pull-ups, burpees, and mountain climbers are future scope.
- Voice guidance is Arabic-first, with visual guidance always available as a fallback.
- Existing authentication, user profile, injury data, language preference, and workout history surfaces are reused conceptually.
- Vision AI feedback is coaching assistance only and must avoid medical claims, diagnosis, or guaranteed injury prevention.
