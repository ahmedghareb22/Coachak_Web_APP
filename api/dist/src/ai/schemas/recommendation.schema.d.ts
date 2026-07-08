import { z } from 'zod';
export declare const RecommendationSchema: z.ZodObject<{
    type: z.ZodEnum<{
        workout: "workout";
        sleep: "sleep";
        hydration: "hydration";
        nutrition: "nutrition";
        recovery: "recovery";
    }>;
    recommendation: z.ZodString;
    reason: z.ZodString;
    suggestedAction: z.ZodString;
    confidence: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
