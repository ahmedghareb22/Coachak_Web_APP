import { z } from 'zod';

export const TemplateItemInputSchema = z.object({
  exerciseId: z.string().uuid(),
  sortOrder: z.number().int().min(0),
  defaultSets: z.number().int().min(1).optional(),
  defaultReps: z.number().int().min(1).optional(),
  defaultWeight: z.number().min(0).optional(),
});

export const CreateTemplateSchema = z.object({
  name: z.string().min(1),
  items: z.array(TemplateItemInputSchema).min(1),
});

export const UpdateTemplateSchema = z.object({
  name: z.string().min(1).optional(),
  items: z.array(TemplateItemInputSchema).optional(),
});

export const UpsertScheduleSchema = z.object({
  templateId: z.string().uuid().nullable(),
});

export const WeekdayParamSchema = z.enum([
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
]);
