"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFormScores = getFormScores;
async function getFormScores(prisma, userId) {
    const sessions = await prisma.formAnalysisSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { errors: true },
    });
    const errorCounts = new Map();
    for (const session of sessions) {
        for (const err of session.errors) {
            if (err.errorCode) {
                errorCounts.set(err.errorCode, (errorCounts.get(err.errorCode) ?? 0) + 1);
            }
        }
    }
    const recurringErrors = [...errorCounts.entries()]
        .filter(([, count]) => count >= 2)
        .map(([code]) => code);
    return {
        recent: sessions.map((s) => ({
            exerciseType: s.exerciseType ?? '',
            score: Number(s.score ?? 0),
            repCount: s.repCount ?? 0,
        })),
        recurringErrors,
        known: sessions.length > 0,
    };
}
//# sourceMappingURL=form.source.js.map