import { PrismaClient } from '@prisma/client';
export declare function getFormScores(prisma: PrismaClient, userId: string): Promise<{
    recent: {
        exerciseType: string;
        score: number;
        repCount: number;
    }[];
    recurringErrors: string[];
    known: boolean;
}>;
