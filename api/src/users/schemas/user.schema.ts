import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  age: z.number().int().min(13).max(120).optional(),
  gender: z.string().optional(),
  heightCm: z.number().int().min(50).max(260).optional(),
  weightKg: z.number().min(20).max(400).optional(),
  goal: z.string().optional(),
  activityLevel: z.string().optional(),
  fitnessLevel: z.string().optional(),
  preferredLanguage: z.enum(['ar', 'en']).optional(),
});

export const UpdateOnboardingSchema = z.object({
  goal: z.string().optional(),
  experienceLevel: z.string().optional(),
  equipment: z.array(z.string()).optional(),
  workoutDays: z.array(z.string()).optional(),
  dietaryPreferences: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  injuries: z.array(z.string()).optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
export type UpdateOnboardingDto = z.infer<typeof UpdateOnboardingSchema>;
