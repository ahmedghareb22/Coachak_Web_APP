import { z } from 'zod';
import { RecommendationTypeSchema } from './context.schema';

export const RecommendationSchema = z.object({
  type: RecommendationTypeSchema,
  recommendation: z.string().min(1),
  reason: z.string().min(1),
  suggestedAction: z.string().min(1),
  confidence: z.number().min(0).max(1).optional(),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;
