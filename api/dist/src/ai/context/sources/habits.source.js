"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPreferences = getPreferences;
async function getPreferences(prisma, userId) {
    const habits = await prisma.habit.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
    });
    if (habits.length === 0) {
        return { known: false };
    }
    const byType = new Map();
    for (const h of habits) {
        if (h.habitType && !byType.has(h.habitType)) {
            byType.set(h.habitType, h);
        }
    }
    const sleep = byType.get('sleep');
    const hydration = byType.get('hydration');
    const steps = byType.get('steps');
    return {
        known: true,
        sleepTarget: sleep?.targetValue ?? null,
        hydrationTargetMl: hydration?.targetValue ?? null,
        stepsTarget: steps?.targetValue ?? null,
    };
}
//# sourceMappingURL=habits.source.js.map