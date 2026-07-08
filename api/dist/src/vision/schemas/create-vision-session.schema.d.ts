import { z } from 'zod';
export declare const CreateVisionSessionSchema: z.ZodObject<{
    exerciseKey: z.ZodEnum<{
        squat: "squat";
        biceps_curl: "biceps_curl";
        push_up: "push_up";
        deadlift: "deadlift";
        lunge: "lunge";
        plank: "plank";
        jumping_jacks: "jumping_jacks";
    }>;
    trackingMode: z.ZodEnum<{
        reps: "reps";
        hold: "hold";
    }>;
    repCount: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    holdSeconds: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    score: z.ZodOptional<z.ZodNumber>;
    durationSeconds: z.ZodNumber;
    aborted: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    lowConfidence: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    topErrors: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
        code: z.ZodString;
        severity: z.ZodEnum<{
            moderate: "moderate";
            minor: "minor";
            major: "major";
        }>;
        occurrences: z.ZodNumber;
    }, z.core.$strip>>>>;
}, z.core.$strip>;
export declare const VisionSessionListQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    pageSize: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    exerciseKey: z.ZodOptional<z.ZodEnum<{
        squat: "squat";
        biceps_curl: "biceps_curl";
        push_up: "push_up";
        deadlift: "deadlift";
        lunge: "lunge";
        plank: "plank";
        jumping_jacks: "jumping_jacks";
    }>>;
}, z.core.$strip>;
