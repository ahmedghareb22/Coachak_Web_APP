import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { resolveExerciseLocale } from '../exercises/exercise-locale.util';
import type {
  CreateTemplateSchema,
  UpdateTemplateSchema,
  UpsertScheduleSchema,
} from './schemas/template.schemas';
import type { z } from 'zod';

type CreateTemplateDto = z.infer<typeof CreateTemplateSchema>;
type UpdateTemplateDto = z.infer<typeof UpdateTemplateSchema>;
type UpsertScheduleDto = z.infer<typeof UpsertScheduleSchema>;

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

@Injectable()
export class WorkoutTemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const templates = await this.prisma.workoutTemplate.findMany({
      where: { userId },
      include: { _count: { select: { items: true } } },
      orderBy: { updatedAt: 'desc' },
    });

    return {
      items: templates.map((t) => ({
        id: t.id,
        name: t.name,
        exerciseCount: t._count.items,
        updatedAt: t.updatedAt.toISOString(),
      })),
    };
  }

  async getById(userId: string, id: string) {
    const template = await this.prisma.workoutTemplate.findFirst({
      where: { id, userId },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          include: { exercise: true },
        },
      },
    });
    if (!template) throw new NotFoundException('Template not found');

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { preferredLanguage: true },
    });
    const locale = resolveExerciseLocale(user.preferredLanguage);

    return {
      id: template.id,
      name: template.name,
      items: template.items.map((item) => ({
        id: item.id,
        exerciseId: item.exerciseId,
        exerciseName:
          locale === 'ar' && item.exercise.nameAr
            ? item.exercise.nameAr
            : (item.exercise.name ?? ''),
        sortOrder: item.sortOrder,
        defaultSets: item.defaultSets,
        defaultReps: item.defaultReps,
        defaultWeight: item.defaultWeight ? Number(item.defaultWeight) : null,
        exerciseAvailable: Boolean(item.exercise),
      })),
    };
  }

  async create(userId: string, dto: CreateTemplateDto) {
    const template = await this.prisma.workoutTemplate.create({
      data: {
        userId,
        name: dto.name,
        items: {
          create: dto.items.map((item) => ({
            exerciseId: item.exerciseId,
            sortOrder: item.sortOrder,
            defaultSets: item.defaultSets,
            defaultReps: item.defaultReps,
            defaultWeight: item.defaultWeight,
          })),
        },
      },
    });
    return this.getById(userId, template.id);
  }

  async update(userId: string, id: string, dto: UpdateTemplateDto) {
    const existing = await this.prisma.workoutTemplate.findFirst({
      where: { id, userId },
    });
    if (!existing) throw new NotFoundException('Template not found');

    await this.prisma.$transaction(async (tx) => {
      if (dto.items) {
        await tx.workoutTemplateItem.deleteMany({ where: { templateId: id } });
        await tx.workoutTemplateItem.createMany({
          data: dto.items.map((item) => ({
            templateId: id,
            exerciseId: item.exerciseId,
            sortOrder: item.sortOrder,
            defaultSets: item.defaultSets,
            defaultReps: item.defaultReps,
            defaultWeight: item.defaultWeight,
          })),
        });
      }
      await tx.workoutTemplate.update({
        where: { id },
        data: { ...(dto.name ? { name: dto.name } : {}) },
      });
    });

    return this.getById(userId, id);
  }

  async duplicate(userId: string, id: string) {
    const source = await this.getById(userId, id);
    return this.create(userId, {
      name: `${source.name} (Copy)`,
      items: source.items.map((item) => ({
        exerciseId: item.exerciseId,
        sortOrder: item.sortOrder,
        defaultSets: item.defaultSets ?? undefined,
        defaultReps: item.defaultReps ?? undefined,
        defaultWeight: item.defaultWeight ?? undefined,
      })),
    });
  }

  async delete(userId: string, id: string) {
    const existing = await this.prisma.workoutTemplate.findFirst({
      where: { id, userId },
    });
    if (!existing) throw new NotFoundException('Template not found');
    await this.prisma.workoutTemplate.delete({ where: { id } });
    return { deleted: true };
  }

  async getSchedule(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { workoutDays: true },
    });

    const entries = await this.prisma.weeklyScheduleEntry.findMany({
      where: { userId },
      include: { template: true },
    });
    const entryMap = new Map(entries.map((e) => [e.weekday, e]));

    return {
      workoutDays: user.workoutDays,
      entries: WEEKDAYS.map((weekday) => {
        const entry = entryMap.get(weekday);
        return {
          weekday,
          templateId: entry?.templateId ?? null,
          templateName: entry?.template?.name ?? null,
          isWorkoutDay: user.workoutDays.includes(weekday),
        };
      }),
    };
  }

  async upsertScheduleEntry(
    userId: string,
    weekday: string,
    dto: UpsertScheduleDto,
  ) {
    if (dto.templateId) {
      const template = await this.prisma.workoutTemplate.findFirst({
        where: { id: dto.templateId, userId },
      });
      if (!template) throw new NotFoundException('Template not found');
    }

    const entry = await this.prisma.weeklyScheduleEntry.upsert({
      where: { userId_weekday: { userId, weekday } },
      create: { userId, weekday, templateId: dto.templateId },
      update: { templateId: dto.templateId },
      include: { template: true },
    });

    return {
      weekday: entry.weekday,
      templateId: entry.templateId,
      templateName: entry.template?.name ?? null,
    };
  }
}
