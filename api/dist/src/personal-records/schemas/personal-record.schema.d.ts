import { z } from 'zod';
export declare const PersonalRecordMetricSchema: z.ZodEnum<{
    max_weight: "max_weight";
    max_reps: "max_reps";
    max_set_volume: "max_set_volume";
}>;
export declare const PersonalRecordEntrySchema: z.ZodObject<{
    metric: z.ZodEnum<{
        max_weight: "max_weight";
        max_reps: "max_reps";
        max_set_volume: "max_set_volume";
    }>;
    value: z.ZodNumber;
    unit: z.ZodString;
    achievedAt: z.ZodString;
}, z.core.$strip>;
export declare const PersonalRecordGroupSchema: z.ZodObject<{
    exerciseId: z.ZodString;
    exerciseName: z.ZodString;
    records: z.ZodArray<z.ZodObject<{
        metric: z.ZodEnum<{
            max_weight: "max_weight";
            max_reps: "max_reps";
            max_set_volume: "max_set_volume";
        }>;
        value: z.ZodNumber;
        unit: z.ZodString;
        achievedAt: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const PersonalRecordListSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        exerciseId: z.ZodString;
        exerciseName: z.ZodString;
        records: z.ZodArray<z.ZodObject<{
            metric: z.ZodEnum<{
                max_weight: "max_weight";
                max_reps: "max_reps";
                max_set_volume: "max_set_volume";
            }>;
            value: z.ZodNumber;
            unit: z.ZodString;
            achievedAt: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
