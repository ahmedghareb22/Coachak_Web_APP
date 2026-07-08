import { z } from 'zod';
export declare const CreateWorkoutSchema: z.ZodObject<{
    workoutName: z.ZodOptional<z.ZodString>;
    templateId: z.ZodOptional<z.ZodString>;
    exerciseIds: z.ZodOptional<z.ZodArray<z.ZodString>>;
    force: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const LogSetSchema: z.ZodObject<{
    exerciseId: z.ZodString;
    reps: z.ZodNumber;
    weight: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const UpdateSessionExercisesSchema: z.ZodObject<{
    addExerciseIds: z.ZodOptional<z.ZodArray<z.ZodString>>;
    removeExerciseIds: z.ZodOptional<z.ZodArray<z.ZodString>>;
    order: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const CompleteWorkoutSchema: z.ZodObject<{
    workoutName: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const WorkoutHistoryQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    pageSize: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const SetSaveResultSchema: z.ZodObject<{
    set: z.ZodObject<{
        id: z.ZodString;
        exerciseId: z.ZodString;
        reps: z.ZodNumber;
        weight: z.ZodNumber;
        setOrder: z.ZodNumber;
    }, z.core.$strip>;
    newPersonalRecords: z.ZodArray<z.ZodObject<{
        metric: z.ZodEnum<{
            max_weight: "max_weight";
            max_reps: "max_reps";
            max_set_volume: "max_set_volume";
        }>;
        value: z.ZodNumber;
        previousValue: z.ZodNullable<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const WorkoutSummarySchema: z.ZodObject<{
    id: z.ZodString;
    durationMinutes: z.ZodNumber;
    exerciseCount: z.ZodNumber;
    setCount: z.ZodNumber;
    totalVolume: z.ZodNumber;
}, z.core.$strip>;
