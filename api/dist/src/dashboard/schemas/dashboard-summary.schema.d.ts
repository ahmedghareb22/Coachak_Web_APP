import { z } from 'zod';
export declare const MetricProgressSchema: z.ZodObject<{
    current: z.ZodNumber;
    target: z.ZodNullable<z.ZodNumber>;
    unit: z.ZodString;
    known: z.ZodBoolean;
}, z.core.$strip>;
export declare const DashboardSummarySchema: z.ZodObject<{
    greeting: z.ZodObject<{
        name: z.ZodNullable<z.ZodString>;
        partOfDay: z.ZodEnum<{
            morning: "morning";
            afternoon: "afternoon";
            evening: "evening";
        }>;
    }, z.core.$strip>;
    calories: z.ZodObject<{
        current: z.ZodNumber;
        target: z.ZodNullable<z.ZodNumber>;
        unit: z.ZodString;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    protein: z.ZodObject<{
        current: z.ZodNumber;
        target: z.ZodNullable<z.ZodNumber>;
        unit: z.ZodString;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    workouts: z.ZodObject<{
        completedToday: z.ZodNumber;
        completedThisWeek: z.ZodNumber;
        weeklyTarget: z.ZodNumber;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    recovery: z.ZodObject<{
        latestScore: z.ZodNullable<z.ZodNumber>;
        trend: z.ZodNullable<z.ZodEnum<{
            flat: "flat";
            up: "up";
            down: "down";
        }>>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    weeklyGoal: z.ZodObject<{
        current: z.ZodNumber;
        target: z.ZodNullable<z.ZodNumber>;
        unit: z.ZodString;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    streak: z.ZodObject<{
        currentDays: z.ZodNumber;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    generatedAt: z.ZodString;
}, z.core.$strip>;
export type MetricProgress = z.infer<typeof MetricProgressSchema>;
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;
