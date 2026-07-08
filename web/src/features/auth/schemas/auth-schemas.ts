import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1).max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords must match',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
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

export type RegisterForm = z.infer<typeof registerSchema>;
export type LoginForm = z.infer<typeof loginSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
