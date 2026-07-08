import { z } from 'zod';

export const ExerciseFiltersSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  muscleGroup: z.string().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  favoritesOnly: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export type ExerciseFilters = z.infer<typeof ExerciseFiltersSchema>;

export const ExerciseListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  category: z.string().nullable(),
  muscleGroup: z.string().nullable(),
  difficulty: z.string().nullable(),
  isFavorite: z.boolean(),
  equipmentWarning: z.boolean().optional(),
});

export const ExerciseListResponseSchema = z.object({
  items: z.array(ExerciseListItemSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const ExerciseDetailSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  category: z.string().nullable(),
  muscleGroup: z.string().nullable(),
  targetedMuscles: z.array(z.string()),
  difficulty: z.string().nullable(),
  instructions: z.string().nullable(),
  commonMistakes: z.string().nullable(),
  equipment: z.array(z.string()),
  mediaUrl: z.string().nullable(),
  isFavorite: z.boolean(),
  equipmentWarning: z.boolean(),
  injuryWarning: z.boolean(),
});
