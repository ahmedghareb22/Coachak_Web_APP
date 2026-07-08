import { z } from 'zod';
import {
  SEVERITIES,
  SUPPORTED_EXERCISE_KEYS,
  TRACKING_MODES,
} from './vision.constants';

export const VisionSessionTopErrorSchema = z.object({
  code: z.string(),
  severity: z.enum(SEVERITIES),
  occurrences: z.number().int().min(1),
});

export const VisionSessionSummarySchema = z.object({
  id: z.string().uuid(),
  exerciseKey: z.enum(SUPPORTED_EXERCISE_KEYS),
  exerciseId: z.string().uuid().nullable(),
  trackingMode: z.enum(TRACKING_MODES),
  repCount: z.number().int().nullable(),
  holdSeconds: z.number().int().nullable(),
  score: z.number().nullable(),
  durationSeconds: z.number().int(),
  aborted: z.boolean(),
  lowConfidence: z.boolean(),
  topErrors: z.array(VisionSessionTopErrorSchema),
  createdAt: z.string().datetime(),
});

export const VisionSessionListItemSchema = VisionSessionSummarySchema.omit({
  topErrors: true,
  exerciseId: true,
});

export const VisionSessionListResponseSchema = z.object({
  items: z.array(VisionSessionListItemSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
});

export const CreateVisionSessionResponseSchema = z.object({
  session: VisionSessionSummarySchema,
});
