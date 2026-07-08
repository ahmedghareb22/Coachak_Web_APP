import { z } from 'zod';
export declare const VisionSessionTopErrorSchema: z.ZodObject<{
    code: z.ZodString;
    severity: z.ZodEnum<{
        moderate: "moderate";
        minor: "minor";
        major: "major";
    }>;
    occurrences: z.ZodNumber;
}, z.core.$strip>;
export declare const VisionSessionSummarySchema: z.ZodObject<{
    id: z.ZodString;
    exerciseKey: z.ZodEnum<{
        squat: "squat";
        biceps_curl: "biceps_curl";
        push_up: "push_up";
        deadlift: "deadlift";
        lunge: "lunge";
        plank: "plank";
        jumping_jacks: "jumping_jacks";
    }>;
    exerciseId: z.ZodNullable<z.ZodString>;
    trackingMode: z.ZodEnum<{
        reps: "reps";
        hold: "hold";
    }>;
    repCount: z.ZodNullable<z.ZodNumber>;
    holdSeconds: z.ZodNullable<z.ZodNumber>;
    score: z.ZodNullable<z.ZodNumber>;
    durationSeconds: z.ZodNumber;
    aborted: z.ZodBoolean;
    lowConfidence: z.ZodBoolean;
    topErrors: z.ZodArray<z.ZodObject<{
        code: z.ZodString;
        severity: z.ZodEnum<{
            moderate: "moderate";
            minor: "minor";
            major: "major";
        }>;
        occurrences: z.ZodNumber;
    }, z.core.$strip>>;
    createdAt: z.ZodString;
}, z.core.$strip>;
export declare const VisionSessionListItemSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodString;
    score: z.ZodNullable<z.ZodNumber>;
    trackingMode: z.ZodEnum<{
        reps: "reps";
        hold: "hold";
    }>;
    repCount: z.ZodNullable<z.ZodNumber>;
    holdSeconds: z.ZodNullable<z.ZodNumber>;
    durationSeconds: z.ZodNumber;
    aborted: z.ZodBoolean;
    lowConfidence: z.ZodBoolean;
    exerciseKey: z.ZodEnum<{
        squat: "squat";
        biceps_curl: "biceps_curl";
        push_up: "push_up";
        deadlift: "deadlift";
        lunge: "lunge";
        plank: "plank";
        jumping_jacks: "jumping_jacks";
    }>;
}, z.core.$strip>;
export declare const VisionSessionListResponseSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodString;
        score: z.ZodNullable<z.ZodNumber>;
        trackingMode: z.ZodEnum<{
            reps: "reps";
            hold: "hold";
        }>;
        repCount: z.ZodNullable<z.ZodNumber>;
        holdSeconds: z.ZodNullable<z.ZodNumber>;
        durationSeconds: z.ZodNumber;
        aborted: z.ZodBoolean;
        lowConfidence: z.ZodBoolean;
        exerciseKey: z.ZodEnum<{
            squat: "squat";
            biceps_curl: "biceps_curl";
            push_up: "push_up";
            deadlift: "deadlift";
            lunge: "lunge";
            plank: "plank";
            jumping_jacks: "jumping_jacks";
        }>;
    }, z.core.$strip>>;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
    total: z.ZodNumber;
}, z.core.$strip>;
export declare const CreateVisionSessionResponseSchema: z.ZodObject<{
    session: z.ZodObject<{
        id: z.ZodString;
        exerciseKey: z.ZodEnum<{
            squat: "squat";
            biceps_curl: "biceps_curl";
            push_up: "push_up";
            deadlift: "deadlift";
            lunge: "lunge";
            plank: "plank";
            jumping_jacks: "jumping_jacks";
        }>;
        exerciseId: z.ZodNullable<z.ZodString>;
        trackingMode: z.ZodEnum<{
            reps: "reps";
            hold: "hold";
        }>;
        repCount: z.ZodNullable<z.ZodNumber>;
        holdSeconds: z.ZodNullable<z.ZodNumber>;
        score: z.ZodNullable<z.ZodNumber>;
        durationSeconds: z.ZodNumber;
        aborted: z.ZodBoolean;
        lowConfidence: z.ZodBoolean;
        topErrors: z.ZodArray<z.ZodObject<{
            code: z.ZodString;
            severity: z.ZodEnum<{
                moderate: "moderate";
                minor: "minor";
                major: "major";
            }>;
            occurrences: z.ZodNumber;
        }, z.core.$strip>>;
        createdAt: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
