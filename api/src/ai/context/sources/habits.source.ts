import { PrismaClient } from '@prisma/client';

export async function getPreferences(prisma: PrismaClient, userId: string) {
  const habits = await prisma.habit.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
  });

  if (habits.length === 0) {
    return { known: false as const };
  }

  const byType = new Map<string, (typeof habits)[0]>();
  for (const h of habits) {
    if (h.habitType && !byType.has(h.habitType)) {
      byType.set(h.habitType, h);
    }
  }

  const sleep = byType.get('sleep');
  const hydration = byType.get('hydration');
  const steps = byType.get('steps');

  return {
    known: true as const,
    sleepTarget: sleep?.targetValue ?? null,
    hydrationTargetMl: hydration?.targetValue ?? null,
    stepsTarget: steps?.targetValue ?? null,
  };
}
