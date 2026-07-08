import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { getRecovery } from '../ai/context/sources/recovery.source';
import { getStreakDays } from '../ai/context/sources/workout.source';
import { getPartOfDay, getTodayRange, getWeekRange } from './date-range.util';
import {
  calculateCalorieTarget,
  calculateHydrationTarget,
  calculateProteinTarget,
  calculateWeeklyWorkoutTarget,
} from './targets.util';
import {
  DashboardSummarySchema,
  type DashboardSummary,
} from './schemas/dashboard-summary.schema';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: string): Promise<DashboardSummary> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    const { start: todayStart, end: todayEnd } = getTodayRange();
    const { start: weekStart, end: weekEnd } = getWeekRange();

    const [
      todayNutrition,
      todayWorkouts,
      weekWorkouts,
      recovery,
      streak,
      hydrationHabit,
    ] = await Promise.all([
      this.prisma.nutritionLog.findMany({
        where: {
          userId,
          createdAt: { gte: todayStart, lt: todayEnd },
        },
      }),
      this.prisma.workout.count({
        where: {
          userId,
          status: 'completed',
          createdAt: { gte: todayStart, lt: todayEnd },
        },
      }),
      this.prisma.workout.findMany({
        where: {
          userId,
          status: 'completed',
          createdAt: { gte: weekStart, lt: weekEnd },
        },
        select: { createdAt: true },
      }),
      getRecovery(this.prisma, userId),
      getStreakDays(this.prisma, userId),
      this.prisma.habit.findFirst({
        where: { userId, habitType: 'hydration' },
        orderBy: { date: 'desc' },
      }),
    ]);

    const caloriesCurrent = todayNutrition.reduce(
      (sum, log) => sum + Number(log.calories ?? 0),
      0,
    );
    const proteinCurrent = todayNutrition.reduce(
      (sum, log) => sum + Number(log.protein ?? 0),
      0,
    );

    const calorieTarget = calculateCalorieTarget(user);
    const proteinTarget = calculateProteinTarget(user);
    const weeklyTarget = calculateWeeklyWorkoutTarget(user);
    void calculateHydrationTarget(user, hydrationHabit);

    const weekWorkoutDays = new Set(
      weekWorkouts.map((w) => w.createdAt.toISOString().slice(0, 10)),
    );

    const summary = {
      greeting: {
        name: user.fullName,
        partOfDay: getPartOfDay(),
      },
      calories: {
        current: caloriesCurrent,
        target: calorieTarget,
        unit: 'kcal',
        known: todayNutrition.length > 0,
      },
      protein: {
        current: proteinCurrent,
        target: proteinTarget,
        unit: 'g',
        known: todayNutrition.length > 0,
      },
      workouts: {
        completedToday: todayWorkouts,
        completedThisWeek: weekWorkoutDays.size,
        weeklyTarget,
        known: todayWorkouts > 0 || weekWorkoutDays.size > 0,
      },
      recovery: {
        latestScore: recovery.latestScore,
        trend: recovery.trend as 'up' | 'down' | 'flat' | null,
        known: recovery.known,
      },
      weeklyGoal: {
        current: weekWorkoutDays.size,
        target: weeklyTarget,
        unit: 'days',
        known: weekWorkoutDays.size > 0,
      },
      streak: {
        currentDays: streak.currentDays,
        known: streak.known,
      },
      generatedAt: new Date().toISOString(),
    };

    return DashboardSummarySchema.parse(summary);
  }
}
