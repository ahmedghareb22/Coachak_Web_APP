import { PrismaClient } from '@prisma/client';

export async function getRecovery(prisma: PrismaClient, userId: string) {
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
  let trend: string | null = null;
  if (scores.length >= 2) {
    const prev = scores[1]?.score ? Number(scores[1].score) : 0;
    const curr = latestScore ?? 0;
    if (curr > prev) trend = 'up';
    else if (curr < prev) trend = 'down';
    else trend = 'flat';
  }
  return { latestScore, trend, known: true };
}
