import { z } from 'zod';
export declare const RecommendationTypeSchema: z.ZodEnum<{
    workout: "workout";
    sleep: "sleep";
    hydration: "hydration";
    nutrition: "nutrition";
    recovery: "recovery";
}>;
export type RecommendationType = z.infer<typeof RecommendationTypeSchema>;
export declare const LanguagePreferenceSchema: z.ZodEnum<{
    ar: "ar";
    en: "en";
}>;
export type LanguagePreference = z.infer<typeof LanguagePreferenceSchema>;
export declare const KnownEmpty: <T extends z.ZodTypeAny>(item: T) => z.ZodObject<{
    recent: z.ZodArray<T>;
    known: z.ZodBoolean;
}, z.core.$strip>;
export declare const MemoryItemSchema: z.ZodObject<{
    id: z.ZodString;
    summary: z.ZodString;
    relevanceScore: z.ZodNumber;
    createdAt: z.ZodString;
}, z.core.$strip>;
export type MemoryItem = z.infer<typeof MemoryItemSchema>;
export declare const ContextObjectSchema: z.ZodObject<{
    userId: z.ZodString;
    languagePreference: z.ZodDefault<z.ZodEnum<{
        ar: "ar";
        en: "en";
    }>>;
    profile: z.ZodObject<{
        fullName: z.ZodNullable<z.ZodString>;
        age: z.ZodNullable<z.ZodNumber>;
        gender: z.ZodNullable<z.ZodString>;
        heightCm: z.ZodNullable<z.ZodNumber>;
        weightKg: z.ZodNullable<z.ZodNumber>;
        goal: z.ZodNullable<z.ZodString>;
        activityLevel: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>;
    goals: z.ZodObject<{
        primaryGoal: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>;
    workoutHistory: z.ZodObject<{
        recent: z.ZodArray<z.ZodObject<{
            workoutName: z.ZodString;
            durationMinutes: z.ZodNullable<z.ZodNumber>;
            caloriesBurned: z.ZodNullable<z.ZodNumber>;
            createdAt: z.ZodString;
        }, z.core.$strip>>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    nutritionHistory: z.ZodObject<{
        recent: z.ZodArray<z.ZodObject<{
            foodName: z.ZodString;
            calories: z.ZodNumber;
            protein: z.ZodNumber;
            carbs: z.ZodNumber;
            fat: z.ZodNumber;
            mealType: z.ZodString;
            createdAt: z.ZodString;
        }, z.core.$strip>>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    recovery: z.ZodObject<{
        latestScore: z.ZodNullable<z.ZodNumber>;
        trend: z.ZodNullable<z.ZodString>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    streak: z.ZodObject<{
        currentDays: z.ZodNumber;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    progress: z.ZodObject<{
        metrics: z.ZodRecord<z.ZodString, z.ZodNumber>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    formScores: z.ZodObject<{
        recent: z.ZodArray<z.ZodObject<{
            exerciseType: z.ZodString;
            score: z.ZodNumber;
            repCount: z.ZodNumber;
        }, z.core.$strip>>;
        recurringErrors: z.ZodArray<z.ZodString>;
        known: z.ZodBoolean;
    }, z.core.$strip>;
    preferences: z.ZodObject<{
        known: z.ZodBoolean;
    }, z.core.$catchall<z.ZodUnknown>>;
    memory: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        summary: z.ZodString;
        relevanceScore: z.ZodNumber;
        createdAt: z.ZodString;
    }, z.core.$strip>>;
    assembledAt: z.ZodString;
}, z.core.$strip>;
export type ContextObject = z.infer<typeof ContextObjectSchema>;
