import { z } from 'zod';

export const RecommendationTypeSchema = z.enum([
  'workout',
  'nutrition',
  'recovery',
  'hydration',
  'sleep',
]);
export type RecommendationType = z.infer<typeof RecommendationTypeSchema>;

export const LanguagePreferenceSchema = z.enum(['ar', 'en']);
export type LanguagePreference = z.infer<typeof LanguagePreferenceSchema>;

export const KnownEmpty = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ recent: z.array(item), known: z.boolean() });

export const MemoryItemSchema = z.object({
  id: z.string().uuid(),
  summary: z.string(),
  relevanceScore: z.number().min(0).max(1),
  createdAt: z.string().datetime(),
});
export type MemoryItem = z.infer<typeof MemoryItemSchema>;

export const ContextObjectSchema = z.object({
  userId: z.string().uuid(),
  languagePreference: LanguagePreferenceSchema.default('ar'),
  profile: z.object({
    fullName: z.string().nullable(),
    age: z.number().int().nullable(),
    gender: z.string().nullable(),
    heightCm: z.number().int().nullable(),
    weightKg: z.number().nullable(),
    goal: z.string().nullable(),
    activityLevel: z.string().nullable(),
  }),
  goals: z.object({ primaryGoal: z.string().nullable() }),
  workoutHistory: KnownEmpty(
    z.object({
      workoutName: z.string(),
      durationMinutes: z.number().int().nullable(),
      caloriesBurned: z.number().int().nullable(),
      createdAt: z.string().datetime(),
    }),
  ),
  nutritionHistory: KnownEmpty(
    z.object({
      foodName: z.string(),
      calories: z.number(),
      protein: z.number(),
      carbs: z.number(),
      fat: z.number(),
      mealType: z.string(),
      createdAt: z.string().datetime(),
    }),
  ),
  recovery: z.object({
    latestScore: z.number().nullable(),
    trend: z.string().nullable(),
    known: z.boolean(),
  }),
  streak: z.object({ currentDays: z.number().int(), known: z.boolean() }),
  progress: z.object({
    metrics: z.record(z.string(), z.number()),
    known: z.boolean(),
  }),
  formScores: z.object({
    recent: z.array(
      z.object({
        exerciseType: z.string(),
        score: z.number(),
        repCount: z.number().int(),
      }),
    ),
    recurringErrors: z.array(z.string()),
    known: z.boolean(),
  }),
  preferences: z.object({ known: z.boolean() }).catchall(z.unknown()),
  memory: z.array(MemoryItemSchema),
  assembledAt: z.string().datetime(),
});
export type ContextObject = z.infer<typeof ContextObjectSchema>;
