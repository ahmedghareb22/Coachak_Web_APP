import { PrismaClient } from '@prisma/client';
export declare function getRecovery(prisma: PrismaClient, userId: string): Promise<{
    latestScore: number | null;
    trend: string | null;
    known: boolean;
}>;
