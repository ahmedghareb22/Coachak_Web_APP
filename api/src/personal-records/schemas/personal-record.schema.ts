import { z } from 'zod';

export const PersonalRecordMetricSchema = z.enum([
  'max_weight',
  'max_reps',
  'max_set_volume',
]);

export const PersonalRecordEntrySchema = z.object({
  metric: PersonalRecordMetricSchema,
  value: z.number(),
  unit: z.string(),
  achievedAt: z.string(),
});

export const PersonalRecordGroupSchema = z.object({
  exerciseId: z.string().uuid(),
  exerciseName: z.string(),
  records: z.array(PersonalRecordEntrySchema),
});

export const PersonalRecordListSchema = z.object({
  items: z.array(PersonalRecordGroupSchema),
});
