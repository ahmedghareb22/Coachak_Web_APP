"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecovery = getRecovery;
async function getRecovery(prisma, userId) {
    const scores = await prisma.recoveryScore.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 2,
    });
    if (scores.length === 0) {
        return { latestScore: null, trend: null, known: false };
    }
    const latest = scores[0];
    const latestScore = latest?.score ? Number(latest.score) : null;
    let trend = null;
    if (scores.length >= 2) {
        const prev = scores[1]?.score ? Number(scores[1].score) : 0;
        const curr = latestScore ?? 0;
        if (curr > prev)
            trend = 'up';
        else if (curr < prev)
            trend = 'down';
        else
            trend = 'flat';
    }
    return { latestScore, trend, known: true };
}
//# sourceMappingURL=recovery.source.js.map