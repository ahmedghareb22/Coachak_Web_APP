import { PrismaClient } from '@prisma/client';
export declare function getProfile(prisma: PrismaClient, userId: string): Promise<{
    fullName: string | null;
    age: number | null;
    gender: string | null;
    heightCm: number | null;
    weightKg: number | null;
    goal: string | null;
    activityLevel: string | null;
    fitnessLevel: string | null;
    experienceLevel: string | null;
    equipment: string[];
    workoutDays: string[];
    dietaryPreferences: string[];
    allergies: string[];
    injuries: string[];
    preferredLanguage: string | null;
}>;
