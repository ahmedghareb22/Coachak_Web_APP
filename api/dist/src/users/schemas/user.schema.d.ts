import { z } from 'zod';
export declare const UpdateProfileSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    age: z.ZodOptional<z.ZodNumber>;
    gender: z.ZodOptional<z.ZodString>;
    heightCm: z.ZodOptional<z.ZodNumber>;
    weightKg: z.ZodOptional<z.ZodNumber>;
    goal: z.ZodOptional<z.ZodString>;
    activityLevel: z.ZodOptional<z.ZodString>;
    fitnessLevel: z.ZodOptional<z.ZodString>;
    preferredLanguage: z.ZodOptional<z.ZodEnum<{
        ar: "ar";
        en: "en";
    }>>;
}, z.core.$strip>;
export declare const UpdateOnboardingSchema: z.ZodObject<{
    goal: z.ZodOptional<z.ZodString>;
    experienceLevel: z.ZodOptional<z.ZodString>;
    equipment: z.ZodOptional<z.ZodArray<z.ZodString>>;
    workoutDays: z.ZodOptional<z.ZodArray<z.ZodString>>;
    dietaryPreferences: z.ZodOptional<z.ZodArray<z.ZodString>>;
    allergies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    injuries: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
export type UpdateOnboardingDto = z.infer<typeof UpdateOnboardingSchema>;
