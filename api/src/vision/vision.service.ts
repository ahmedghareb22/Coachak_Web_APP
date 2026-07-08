import { Injectable, NotFoundException } from '@nestjs/common';
import type { FormAnalysisError, FormAnalysisSession } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import type {
  CreateVisionSessionSchema,
  VisionSessionListQuerySchema,
} from './schemas/create-vision-session.schema';
import {
  EXERCISE_KEY_TO_CATALOG_NAME,
  SEVERITY_RANK,
  SUPPORTED_EXERCISE_KEYS,
  type SupportedExerciseKey,
  type VisionSeverity,
} from './schemas/vision.constants';
import type { z } from 'zod';

type CreateVisionSessionDto = z.infer<typeof CreateVisionSessionSchema>;
type VisionSessionListQuery = z.infer<typeof VisionSessionListQuerySchema>;

type SessionWithErrors = FormAnalysisSession & {
  errors: FormAnalysisError[];
};

export function sortVisionTopErrors(
  errors: Pick<FormAnalysisError, 'errorCode' | 'severity' | 'occurrences'>[],
) {
  return [...errors].sort((a, b) => {
    const occurrenceDiff = (b.occurrences ?? 1) - (a.occurrences ?? 1);
    if (occurrenceDiff !== 0) return occurrenceDiff;

    const aSeverity = (a.severity ?? 'minor') as VisionSeverity;
    const bSeverity = (b.severity ?? 'minor') as VisionSeverity;
    return SEVERITY_RANK[bSeverity] - SEVERITY_RANK[aSeverity];
  });
}

export function mapVisionSessionView(
  session: SessionWithErrors,
  options: { includeTopErrors?: boolean } = {},
) {
  const includeTopErrors = options.includeTopErrors ?? true;
  const exerciseKey = session.exerciseType as SupportedExerciseKey;

  const base = {
    id: session.id,
    exerciseKey,
    exerciseId: session.exerciseId,
    trackingMode: session.trackingMode as 'reps' | 'hold',
    repCount: session.repCount,
    holdSeconds: session.holdSeconds,
    score: session.score === null ? null : Number(session.score),
    durationSeconds: session.durationSeconds,
    aborted: session.aborted,
    lowConfidence: session.lowConfidence,
    createdAt: session.createdAt.toISOString(),
  };

  if (!includeTopErrors) {
    return base;
  }

  return {
    ...base,
    topErrors: sortVisionTopErrors(session.errors).map((error) => ({
      code: error.errorCode ?? '',
      severity: (error.severity ?? 'minor') as VisionSeverity,
      occurrences: error.occurrences,
    })),
  };
}

@Injectable()
export class VisionService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveExerciseId(
    exerciseKey: SupportedExerciseKey,
  ): Promise<string | null> {
    const catalogName = EXERCISE_KEY_TO_CATALOG_NAME[exerciseKey];
    const exercise = await this.prisma.exercise.findFirst({
      where: {
        name: { equals: catalogName, mode: 'insensitive' },
      },
      select: { id: true },
    });
    return exercise?.id ?? null;
  }

  async createSummary(userId: string, dto: CreateVisionSessionDto) {
    const exerciseId = await this.resolveExerciseId(dto.exerciseKey);

    const session = await this.prisma.formAnalysisSession.create({
      data: {
        userId,
        exerciseType: dto.exerciseKey,
        exerciseId,
        trackingMode: dto.trackingMode,
        repCount: dto.trackingMode === 'reps' ? dto.repCount : null,
        holdSeconds: dto.trackingMode === 'hold' ? dto.holdSeconds : null,
        score: dto.score,
        durationSeconds: dto.durationSeconds,
        aborted: dto.aborted,
        lowConfidence: dto.lowConfidence,
        errors: {
          create: (dto.topErrors ?? []).map((error) => ({
            errorCode: error.code,
            severity: error.severity,
            occurrences: error.occurrences,
          })),
        },
      },
      include: { errors: true },
    });

    return {
      session: mapVisionSessionView(session),
    };
  }

  async listSummaries(userId: string, query: VisionSessionListQuery) {
    const where = {
      userId,
      ...(query.exerciseKey ? { exerciseType: query.exerciseKey } : {}),
    };
    const skip = (query.page - 1) * query.pageSize;

    const [total, sessions] = await Promise.all([
      this.prisma.formAnalysisSession.count({ where }),
      this.prisma.formAnalysisSession.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.pageSize,
      }),
    ]);

    return {
      items: sessions.map((session) =>
        mapVisionSessionView({ ...session, errors: [] }, { includeTopErrors: false }),
      ),
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }

  async getSummary(userId: string, sessionId: string) {
    const session = await this.prisma.formAnalysisSession.findFirst({
      where: { id: sessionId, userId },
      include: { errors: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return mapVisionSessionView(session);
  }
}

export function isSupportedExerciseKey(
  value: string,
): value is SupportedExerciseKey {
  return (SUPPORTED_EXERCISE_KEYS as readonly string[]).includes(value);
}
