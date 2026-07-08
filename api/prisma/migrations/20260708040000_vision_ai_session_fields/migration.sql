-- Extend FormAnalysisSession for Vision AI summaries
ALTER TABLE "form_analysis_sessions"
ADD COLUMN "exercise_id" UUID,
ADD COLUMN "tracking_mode" TEXT NOT NULL DEFAULT 'reps',
ADD COLUMN "hold_seconds" INTEGER,
ADD COLUMN "duration_seconds" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "aborted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "low_confidence" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "form_analysis_sessions"
ADD CONSTRAINT "form_analysis_sessions_exercise_id_fkey"
FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "idx_form_analysis_sessions_user"
ON "form_analysis_sessions"("user_id");

CREATE INDEX "idx_form_analysis_sessions_user_created"
ON "form_analysis_sessions"("user_id", "created_at");

-- Extend FormAnalysisError with occurrence counts for top-error ranking
ALTER TABLE "form_analysis_errors"
ADD COLUMN "occurrences" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "form_analysis_errors"
DROP CONSTRAINT IF EXISTS "form_analysis_errors_session_id_fkey";

ALTER TABLE "form_analysis_errors"
ADD CONSTRAINT "form_analysis_errors_session_id_fkey"
FOREIGN KEY ("session_id") REFERENCES "form_analysis_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
