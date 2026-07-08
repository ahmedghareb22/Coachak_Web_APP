import { PrismaClient } from '@prisma/client';
export declare function getNutritionHistory(prisma: PrismaClient, userId: string): Promise<{
    recent: {
        foodName: string;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        mealType: string;
        createdAt: string;
    }[];
    known: boolean;
}>;
