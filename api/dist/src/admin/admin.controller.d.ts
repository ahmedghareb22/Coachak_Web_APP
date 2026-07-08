import { z } from 'zod';
import { PrismaService } from '../database/prisma.service';
declare const AdminExerciseSchema: z.ZodObject<{
    name: z.ZodString;
    category: z.ZodOptional<z.ZodString>;
    muscleGroup: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodOptional<z.ZodString>;
    instructions: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare class AdminController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listUsers(): Promise<{
        success: boolean;
        data: {
            users: {
                id: string;
                email: string | null;
                fullName: string | null;
                createdAt: Date;
                role: string;
                emailVerified: boolean;
            }[];
        };
    }>;
    analytics(): Promise<{
        success: boolean;
        data: {
            totalUsers: number;
            verifiedUsers: number;
        };
    }>;
    createExercise(body: z.infer<typeof AdminExerciseSchema>): Promise<{
        success: boolean;
        data: {
            instructions: string | null;
            commonMistakes: string | null;
            id: string;
            equipment: string[];
            name: string | null;
            nameAr: string | null;
            category: string | null;
            muscleGroup: string | null;
            targetedMuscles: string[];
            difficulty: string | null;
            instructionsAr: string | null;
            commonMistakesAr: string | null;
            mediaUrl: string | null;
        };
    }>;
}
export {};
