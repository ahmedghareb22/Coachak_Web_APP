import { PrismaClient } from '@prisma/client';
export declare function getPreferences(prisma: PrismaClient, userId: string): Promise<{
    known: false;
    sleepTarget?: undefined;
    hydrationTargetMl?: undefined;
    stepsTarget?: undefined;
} | {
    known: true;
    sleepTarget: number | null;
    hydrationTargetMl: number | null;
    stepsTarget: number | null;
}>;
