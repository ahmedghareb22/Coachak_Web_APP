import { z } from 'zod';

export const MetricProgressSchema = z.object({
  current: z.number().nonnegative(),
  target: z.number().nonnegative().nullable(),
  unit: z.string(),
  known: z.boolean(),
});

export const DashboardSummarySchema = z.object({
  greeting: z.object({
    name: z.string().nullable(),
    partOfDay: z.enum(['morning', 'afternoon', 'evening']),
  }),
  calories: MetricProgressSchema,
  protein: MetricProgressSchema,
  workouts: z.object({
    completedToday: z.number().int().nonnegative(),
    completedThisWeek: z.number().int().nonnegative(),
    weeklyTarget: z.number().int().nonnegative(),
    known: z.boolean(),
  }),
  recovery: z.object({
    latestScore: z.number().nullable(),
    trend: z.enum(['up', 'down', 'flat']).nullable(),
    known: z.boolean(),
  }),
  weeklyGoal: MetricProgressSchema,
  streak: z.object({
    currentDays: z.number().int().nonnegative(),
    known: z.boolean(),
  }),
  generatedAt: z.string().datetime(),
});

export type MetricProgress = z.infer<typeof MetricProgressSchema>;
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;
