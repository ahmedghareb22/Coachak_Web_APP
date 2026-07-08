import { PrismaClient } from '@prisma/client';
export declare function getWorkoutHistory(prisma: PrismaClient, userId: string): Promise<{
    recent: {
        workoutName: string;
        durationMinutes: number | null;
        caloriesBurned: number | null;
        createdAt: string;
    }[];
    known: boolean;
}>;
export declare function getStreakDays(prisma: PrismaClient, userId: string): Promise<{
    currentDays: number;
    known: boolean;
}>;
