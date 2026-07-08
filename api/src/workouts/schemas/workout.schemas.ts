import { z } from 'zod';

export const CreateWorkoutSchema = z.object({
  workoutName: z.string().optional(),
  templateId: z.string().uuid().optional(),
  exerciseIds: z.array(z.string().uuid()).optional(),
  force: z.boolean().optional().default(false),
});

export const LogSetSchema = z.object({
  exerciseId: z.string().uuid(),
  reps: z.number().int().min(1),
  weight: z.number().min(0).optional().default(0),
  notes: z.string().max(500).optional(),
});

export const UpdateSessionExercisesSchema = z.object({
  addExerciseIds: z.array(z.string().uuid()).optional(),
  removeExerciseIds: z.array(z.string().uuid()).optional(),
  order: z.array(z.string().uuid()).optional(),
});

export const CompleteWorkoutSchema = z.object({
  workoutName: z.string().optional(),
});

export const WorkoutHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const SetSaveResultSchema = z.object({
  set: z.object({
    id: z.string().uuid(),
    exerciseId: z.string().uuid(),
    reps: z.number(),
    weight: z.number(),
    setOrder: z.number(),
  }),
  newPersonalRecords: z.array(
    z.object({
      metric: z.enum(['max_weight', 'max_reps', 'max_set_volume']),
      value: z.number(),
      previousValue: z.number().nullable(),
    }),
  ),
});

export const WorkoutSummarySchema = z.object({
  id: z.string().uuid(),
  durationMinutes: z.number(),
  exerciseCount: z.number(),
  setCount: z.number(),
  totalVolume: z.number(),
});
