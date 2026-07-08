import { z } from 'zod';
import {
  MAX_TOP_ERRORS,
  SEVERITIES,
  SUPPORTED_EXERCISE_KEYS,
  TRACKING_MODES,
} from './vision.constants';

const TopErrorSchema = z.object({
  code: z.string().min(1),
  severity: z.enum(SEVERITIES),
  occurrences: z.number().int().min(1),
});

export const CreateVisionSessionSchema = z
  .object({
    exerciseKey: z.enum(SUPPORTED_EXERCISE_KEYS),
    trackingMode: z.enum(TRACKING_MODES),
    repCount: z.number().int().min(0).nullable().optional(),
    holdSeconds: z.number().int().min(0).nullable().optional(),
    score: z.number().int().min(0).max(100).optional(),
    durationSeconds: z.number().int().min(0),
    aborted: z.boolean().optional().default(false),
    lowConfidence: z.boolean().optional().default(false),
    topErrors: z.array(TopErrorSchema).max(MAX_TOP_ERRORS).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.trackingMode === 'reps') {
      if (data.repCount === null || data.repCount === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['repCount'],
          message: 'repCount is required when trackingMode is reps',
        });
      }
      if (data.holdSeconds !== null && data.holdSeconds !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['holdSeconds'],
          message:
            'holdSeconds must be null or omitted when trackingMode is reps',
        });
      }
    }

    if (data.trackingMode === 'hold') {
      if (data.holdSeconds === null || data.holdSeconds === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['holdSeconds'],
          message: 'holdSeconds is required when trackingMode is hold',
        });
      }
      if (data.repCount !== null && data.repCount !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['repCount'],
          message: 'repCount must be null or omitted when trackingMode is hold',
        });
      }
    }
  });

export const VisionSessionListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  exerciseKey: z.enum(SUPPORTED_EXERCISE_KEYS).optional(),
});
