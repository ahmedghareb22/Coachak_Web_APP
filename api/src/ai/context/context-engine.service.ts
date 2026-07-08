import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../redis/redis.service';
import {
  ContextObject,
  ContextObjectSchema,
  LanguagePreference,
  MemoryItem,
} from '../schemas/context.schema';
import { getProfile } from './sources/profile.source';
import { getWorkoutHistory, getStreakDays } from './sources/workout.source';
import { getNutritionHistory } from './sources/nutrition.source';
import { getRecovery } from './sources/recovery.source';
import { getFormScores } from './sources/form.source';
import { getPreferences } from './sources/habits.source';

@Injectable()
export class ContextEngineService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async assembleContext(
    userId: string,
    languagePreference: LanguagePreference = 'ar',
    memory: MemoryItem[] = [],
  ): Promise<ContextObject> {
    const cacheKey = `context:${userId}`;
    const cached = await this.redis.getJson<ContextObject>(cacheKey);
    if (cached && cached.memory.length === memory.length) {
      return cached;
    }

    const [
      profile,
      workoutHistory,
      streak,
      nutritionHistory,
      recovery,
      formScores,
      preferences,
    ] = await Promise.all([
      getProfile(this.prisma, userId),
      getWorkoutHistory(this.prisma, userId),
      getStreakDays(this.prisma, userId),
      getNutritionHistory(this.prisma, userId),
      getRecovery(this.prisma, userId),
      getFormScores(this.prisma, userId),
      getPreferences(this.prisma, userId),
    ]);

    const workoutsLast30 = await this.prisma.workout.count({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    });

    const avgFormScore =
      formScores.recent.length > 0
        ? formScores.recent.reduce(
            (s: number, f: { score: number }) => s + f.score,
            0,
          ) / formScores.recent.length
        : 0;

    const context: ContextObject = {
      userId,
      languagePreference,
      profile,
      goals: { primaryGoal: profile.goal },
      workoutHistory,
      nutritionHistory,
      recovery,
      streak,
      progress: {
        metrics: {
          workoutsLast30Days: workoutsLast30,
          avgFormScore,
        },
        known:
          workoutHistory.known || formScores.known || nutritionHistory.known,
      },
      formScores,
      preferences,
      memory,
      assembledAt: new Date().toISOString(),
    };

    const validated = ContextObjectSchema.parse(context);
    await this.redis.setJson(cacheKey, validated, 30);
    return validated;
  }

  async invalidate(userId: string): Promise<void> {
    await this.redis.del(`context:${userId}`);
  }
}
