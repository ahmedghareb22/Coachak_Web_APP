"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNutritionHistory = getNutritionHistory;
async function getNutritionHistory(prisma, userId) {
    const recent = await prisma.nutritionLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
    });
    return {
        recent: recent.map((n) => ({
            foodName: n.foodName ?? '',
            calories: Number(n.calories ?? 0),
            protein: Number(n.protein ?? 0),
            carbs: Number(n.carbs ?? 0),
            fat: Number(n.fat ?? 0),
            mealType: n.mealType ?? '',
            createdAt: n.createdAt.toISOString(),
        })),
        known: recent.length > 0,
    };
}
//# sourceMappingURL=nutrition.source.js.map