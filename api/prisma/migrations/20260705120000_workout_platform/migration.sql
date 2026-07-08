-- CreateEnum
CREATE TYPE "WorkoutStatus" AS ENUM ('in_progress', 'completed', 'abandoned');

-- CreateEnum
CREATE TYPE "PersonalRecordMetric" AS ENUM ('max_weight', 'max_reps', 'max_set_volume');

-- AlterTable exercises
ALTER TABLE "exercises" ADD COLUMN "name_ar" TEXT,
ADD COLUMN "targeted_muscles" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "instructions_ar" TEXT,
ADD COLUMN "common_mistakes" TEXT,
ADD COLUMN "common_mistakes_ar" TEXT,
ADD COLUMN "equipment" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "media_url" TEXT;

-- AlterTable workouts
ALTER TABLE "workouts" ADD COLUMN "status" "WorkoutStatus" NOT NULL DEFAULT 'completed',
ADD COLUMN "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "completed_at" TIMESTAMP(3),
ADD COLUMN "template_id" UUID,
ADD COLUMN "planned_exercise_ids" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Backfill existing workouts as completed
UPDATE "workouts"
SET "started_at" = "created_at",
    "completed_at" = "created_at",
    "status" = 'completed'
WHERE "completed_at" IS NULL;

-- AlterTable workout_sets
ALTER TABLE "workout_sets" ADD COLUMN "notes" TEXT;

-- CreateTable workout_templates
CREATE TABLE "workout_templates" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workout_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable workout_template_items
CREATE TABLE "workout_template_items" (
    "id" UUID NOT NULL,
    "template_id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "default_sets" INTEGER,
    "default_reps" INTEGER,
    "default_weight" DECIMAL(65,30),

    CONSTRAINT "workout_template_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable weekly_schedule_entries
CREATE TABLE "weekly_schedule_entries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "weekday" TEXT NOT NULL,
    "template_id" UUID,

    CONSTRAINT "weekly_schedule_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable personal_records
CREATE TABLE "personal_records" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "metric" "PersonalRecordMetric" NOT NULL,
    "value" DECIMAL(65,30) NOT NULL,
    "achieved_at" TIMESTAMP(3) NOT NULL,
    "source_workout_id" UUID,
    "source_set_id" UUID,

    CONSTRAINT "personal_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable favorite_exercises
CREATE TABLE "favorite_exercises" (
    "user_id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorite_exercises_pkey" PRIMARY KEY ("user_id","exercise_id")
);

-- CreateIndex
CREATE INDEX "idx_workouts_user_status" ON "workouts"("user_id", "status");

-- CreateIndex
CREATE INDEX "idx_workout_templates_user" ON "workout_templates"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_template_item_order" ON "workout_template_items"("template_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "uq_schedule_user_weekday" ON "weekly_schedule_entries"("user_id", "weekday");

-- CreateIndex
CREATE INDEX "idx_personal_records_user" ON "personal_records"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_pr_user_exercise_metric" ON "personal_records"("user_id", "exercise_id", "metric");

-- CreateIndex
CREATE UNIQUE INDEX "uq_workouts_user_active" ON "workouts"("user_id") WHERE "status" = 'in_progress';

-- AddForeignKey
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workout_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_templates" ADD CONSTRAINT "workout_templates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_template_items" ADD CONSTRAINT "workout_template_items_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workout_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_template_items" ADD CONSTRAINT "workout_template_items_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_schedule_entries" ADD CONSTRAINT "weekly_schedule_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_schedule_entries" ADD CONSTRAINT "weekly_schedule_entries_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workout_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_records" ADD CONSTRAINT "personal_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_records" ADD CONSTRAINT "personal_records_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorite_exercises" ADD CONSTRAINT "favorite_exercises_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorite_exercises" ADD CONSTRAINT "favorite_exercises_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey (cascade delete sets when workout deleted)
ALTER TABLE "workout_sets" DROP CONSTRAINT IF EXISTS "workout_sets_workout_id_fkey";
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_workout_id_fkey" FOREIGN KEY ("workout_id") REFERENCES "workouts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
