import { z } from 'zod';

export const MealSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  description: z.string(),
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
});

export const DailyPlanSchema = z.object({
  date: z.string(),
  workout: z
    .object({
      title: z.string(),
      focus: z.string(),
      items: z.array(z.string()),
    })
    .nullable(),
  meals: z.array(MealSchema),
  hydration: z.object({ targetMl: z.number().int().positive() }),
  recovery: z.object({ sleepTarget: z.string(), notes: z.string() }),
  tasks: z.array(z.string()),
});
export type DailyPlan = z.infer<typeof DailyPlanSchema>;

export const WeeklyPlanSchema = z.object({
  weekOf: z.string(),
  focus: z.string(),
  days: z.array(DailyPlanSchema).length(7),
});
export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;
