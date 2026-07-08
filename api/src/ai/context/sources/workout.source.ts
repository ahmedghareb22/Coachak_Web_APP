import { PrismaClient } from '@prisma/client';

export async function getWorkoutHistory(prisma: PrismaClient, userId: string) {
  const recent = await prisma.workout.findMany({
    where: { userId, status: 'completed' },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
  return {
    recent: recent.map((w) => ({
      workoutName: w.workoutName ?? '',
      durationMinutes: w.durationMinutes,
      caloriesBurned: w.caloriesBurned,
      createdAt: w.createdAt.toISOString(),
    })),
    known: recent.length > 0,
  };
}

export async function getStreakDays(prisma: PrismaClient, userId: string) {
  const workouts = await prisma.workout.findMany({
    where: { userId, status: 'completed' },
    select: { createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  if (workouts.length === 0) {
    return { currentDays: 0, known: false };
  }

  const dates = new Set(
    workouts.map((w) => w.createdAt.toISOString().slice(0, 10)),
  );
  const sortedDates = [...dates].sort().reverse();
  let streak = 0;
  const today = new Date();
  const check = new Date(today);

  for (let i = 0; i < 365; i++) {
    const key = check.toISOString().slice(0, 10);
    if (sortedDates.includes(key)) {
      streak++;
      check.setDate(check.getDate() - 1);
    } else if (i === 0) {
      check.setDate(check.getDate() - 1);
      continue;
    } else {
      break;
    }
  }

  return { currentDays: streak, known: true };
}
