import { z } from 'zod';
export declare const ExerciseFiltersSchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    muscleGroup: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodOptional<z.ZodEnum<{
        intermediate: "intermediate";
        advanced: "advanced";
        beginner: "beginner";
    }>>;
    favoritesOnly: z.ZodPipe<z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodString]>>, z.ZodTransform<boolean, string | boolean | undefined>>;
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    pageSize: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export type ExerciseFilters = z.infer<typeof ExerciseFiltersSchema>;
export declare const ExerciseListItemSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    category: z.ZodNullable<z.ZodString>;
    muscleGroup: z.ZodNullable<z.ZodString>;
    difficulty: z.ZodNullable<z.ZodString>;
    isFavorite: z.ZodBoolean;
    equipmentWarning: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const ExerciseListResponseSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        category: z.ZodNullable<z.ZodString>;
        muscleGroup: z.ZodNullable<z.ZodString>;
        difficulty: z.ZodNullable<z.ZodString>;
        isFavorite: z.ZodBoolean;
        equipmentWarning: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
    total: z.ZodNumber;
    totalPages: z.ZodNumber;
}, z.core.$strip>;
export declare const ExerciseDetailSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    category: z.ZodNullable<z.ZodString>;
    muscleGroup: z.ZodNullable<z.ZodString>;
    targetedMuscles: z.ZodArray<z.ZodString>;
    difficulty: z.ZodNullable<z.ZodString>;
    instructions: z.ZodNullable<z.ZodString>;
    commonMistakes: z.ZodNullable<z.ZodString>;
    equipment: z.ZodArray<z.ZodString>;
    mediaUrl: z.ZodNullable<z.ZodString>;
    isFavorite: z.ZodBoolean;
    equipmentWarning: z.ZodBoolean;
    injuryWarning: z.ZodBoolean;
}, z.core.$strip>;
