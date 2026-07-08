import { Injectable } from '@nestjs/common';
import { PersonalRecordMetric } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { calculateSetVolume } from './volume.util';

export type NewPersonalRecord = {
  metric: 'max_weight' | 'max_reps' | 'max_set_volume';
  value: number;
  previousValue: number | null;
};

@Injectable()
export class PersonalRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async evaluateOnSetSave(
    userId: string,
    exerciseId: string,
    reps: number,
    weight: number,
    sourceWorkoutId: string,
    sourceSetId: string,
  ): Promise<NewPersonalRecord[]> {
    const candidates: Array<{
      metric: PersonalRecordMetric;
      value: number;
    }> = [
      { metric: PersonalRecordMetric.max_weight, value: weight },
      { metric: PersonalRecordMetric.max_reps, value: reps },
      {
        metric: PersonalRecordMetric.max_set_volume,
        value: calculateSetVolume(reps, weight),
      },
    ];

    const results: NewPersonalRecord[] = [];

    for (const candidate of candidates) {
      const existing = await this.prisma.personalRecord.findUnique({
        where: {
          userId_exerciseId_metric: {
            userId,
            exerciseId,
            metric: candidate.metric,
          },
        },
      });

      if (!existing) {
        await this.prisma.personalRecord.create({
          data: {
            userId,
            exerciseId,
            metric: candidate.metric,
            value: candidate.value,
            achievedAt: new Date(),
            sourceWorkoutId,
            sourceSetId,
          },
        });
        continue;
      }

      const previous = Number(existing.value);
      if (candidate.value > previous) {
        await this.prisma.personalRecord.update({
          where: { id: existing.id },
          data: {
            value: candidate.value,
            achievedAt: new Date(),
            sourceWorkoutId,
            sourceSetId,
          },
        });
        results.push({
          metric: candidate.metric,
          value: candidate.value,
          previousValue: previous,
        });
      }
    }

    return results;
  }

  async list(userId: string, exerciseId?: string) {
    const records = await this.prisma.personalRecord.findMany({
      where: {
        userId,
        ...(exerciseId ? { exerciseId } : {}),
      },
      include: {
        exercise: { select: { name: true, nameAr: true } },
      },
      orderBy: { achievedAt: 'desc' },
    });

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { preferredLanguage: true },
    });
    const locale = user.preferredLanguage === 'ar' ? 'ar' : 'en';

    const grouped = new Map<
      string,
      {
        exerciseId: string;
        exerciseName: string;
        records: Array<{
          metric: string;
          value: number;
          unit: string;
          achievedAt: string;
        }>;
      }
    >();

    for (const record of records) {
      const name =
        locale === 'ar' && record.exercise.nameAr
          ? record.exercise.nameAr
          : (record.exercise.name ?? '');
      const entry = grouped.get(record.exerciseId) ?? {
        exerciseId: record.exerciseId,
        exerciseName: name,
        records: [],
      };

      entry.records.push({
        metric: record.metric,
        value: Number(record.value),
        unit: this.metricUnit(record.metric),
        achievedAt: record.achievedAt.toISOString(),
      });
      grouped.set(record.exerciseId, entry);
    }

    return { items: [...grouped.values()] };
  }

  private metricUnit(metric: PersonalRecordMetric): string {
    switch (metric) {
      case PersonalRecordMetric.max_reps:
        return 'reps';
      default:
        return 'kg';
    }
  }
}
