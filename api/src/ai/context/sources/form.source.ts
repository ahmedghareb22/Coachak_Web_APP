import { PrismaClient } from '@prisma/client';

export async function getFormScores(prisma: PrismaClient, userId: string) {
  const sessions = await prisma.formAnalysisSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { errors: true },
  });

  const errorCounts = new Map<string, number>();
  for (const session of sessions) {
    for (const err of session.errors) {
      if (err.errorCode) {
        errorCounts.set(
          err.errorCode,
          (errorCounts.get(err.errorCode) ?? 0) + 1,
        );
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
