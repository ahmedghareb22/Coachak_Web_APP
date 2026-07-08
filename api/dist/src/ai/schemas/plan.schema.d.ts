import { z } from 'zod';
export declare const MealSchema: z.ZodObject<{
    mealType: z.ZodEnum<{
        breakfast: "breakfast";
        lunch: "lunch";
        dinner: "dinner";
        snack: "snack";
    }>;
    description: z.ZodString;
    calories: z.ZodNumber;
    protein: z.ZodNumber;
}, z.core.$strip>;
export declare const DailyPlanSchema: z.ZodObject<{
    date: z.ZodString;
    workout: z.ZodNullable<z.ZodObject<{
        title: z.ZodString;
        focus: z.ZodString;
        items: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
    meals: z.ZodArray<z.ZodObject<{
        mealType: z.ZodEnum<{
            breakfast: "breakfast";
            lunch: "lunch";
            dinner: "dinner";
            snack: "snack";
        }>;
        description: z.ZodString;
        calories: z.ZodNumber;
        protein: z.ZodNumber;
    }, z.core.$strip>>;
    hydration: z.ZodObject<{
        targetMl: z.ZodNumber;
    }, z.core.$strip>;
    recovery: z.ZodObject<{
        sleepTarget: z.ZodString;
        notes: z.ZodString;
    }, z.core.$strip>;
    tasks: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export type DailyPlan = z.infer<typeof DailyPlanSchema>;
export declare const WeeklyPlanSchema: z.ZodObject<{
    weekOf: z.ZodString;
    focus: z.ZodString;
    days: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        workout: z.ZodNullable<z.ZodObject<{
            title: z.ZodString;
            focus: z.ZodString;
            items: z.ZodArray<z.ZodString>;
        }, z.core.$strip>>;
        meals: z.ZodArray<z.ZodObject<{
            mealType: z.ZodEnum<{
                breakfast: "breakfast";
                lunch: "lunch";
                dinner: "dinner";
                snack: "snack";
            }>;
            description: z.ZodString;
            calories: z.ZodNumber;
            protein: z.ZodNumber;
        }, z.core.$strip>>;
        hydration: z.ZodObject<{
            targetMl: z.ZodNumber;
        }, z.core.$strip>;
        recovery: z.ZodObject<{
            sleepTarget: z.ZodString;
            notes: z.ZodString;
        }, z.core.$strip>;
        tasks: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;
