"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextObjectSchema = exports.MemoryItemSchema = exports.KnownEmpty = exports.LanguagePreferenceSchema = exports.RecommendationTypeSchema = void 0;
const zod_1 = require("zod");
exports.RecommendationTypeSchema = zod_1.z.enum([
    'workout',
    'nutrition',
    'recovery',
    'hydration',
    'sleep',
]);
exports.LanguagePreferenceSchema = zod_1.z.enum(['ar', 'en']);
const KnownEmpty = (item) => zod_1.z.object({ recent: zod_1.z.array(item), known: zod_1.z.boolean() });
exports.KnownEmpty = KnownEmpty;
exports.MemoryItemSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    summary: zod_1.z.string(),
    relevanceScore: zod_1.z.number().min(0).max(1),
    createdAt: zod_1.z.string().datetime(),
});
exports.ContextObjectSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    languagePreference: exports.LanguagePreferenceSchema.default('ar'),
    profile: zod_1.z.object({
        fullName: zod_1.z.string().nullable(),
        age: zod_1.z.number().int().nullable(),
        gender: zod_1.z.string().nullable(),
        heightCm: zod_1.z.number().int().nullable(),
        weightKg: zod_1.z.number().nullable(),
        goal: zod_1.z.string().nullable(),
        activityLevel: zod_1.z.string().nullable(),
    }),
    goals: zod_1.z.object({ primaryGoal: zod_1.z.string().nullable() }),
    workoutHistory: (0, exports.KnownEmpty)(zod_1.z.object({
        workoutName: zod_1.z.string(),
        durationMinutes: zod_1.z.number().int().nullable(),
        caloriesBurned: zod_1.z.number().int().nullable(),
        createdAt: zod_1.z.string().datetime(),
    })),
    nutritionHistory: (0, exports.KnownEmpty)(zod_1.z.object({
        foodName: zod_1.z.string(),
        calories: zod_1.z.number(),
        protein: zod_1.z.number(),
        carbs: zod_1.z.number(),
        fat: zod_1.z.number(),
        mealType: zod_1.z.string(),
        createdAt: zod_1.z.string().datetime(),
    })),
    recovery: zod_1.z.object({
        latestScore: zod_1.z.number().nullable(),
        trend: zod_1.z.string().nullable(),
        known: zod_1.z.boolean(),
    }),
    streak: zod_1.z.object({ currentDays: zod_1.z.number().int(), known: zod_1.z.boolean() }),
    progress: zod_1.z.object({
        metrics: zod_1.z.record(zod_1.z.string(), zod_1.z.number()),
        known: zod_1.z.boolean(),
    }),
    formScores: zod_1.z.object({
        recent: zod_1.z.array(zod_1.z.object({
            exerciseType: zod_1.z.string(),
            score: zod_1.z.number(),
            repCount: zod_1.z.number().int(),
        })),
        recurringErrors: zod_1.z.array(zod_1.z.string()),
        known: zod_1.z.boolean(),
    }),
    preferences: zod_1.z.object({ known: zod_1.z.boolean() }).catchall(zod_1.z.unknown()),
    memory: zod_1.z.array(exports.MemoryItemSchema),
    assembledAt: zod_1.z.string().datetime(),
});
//# sourceMappingURL=context.schema.js.map