"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkoutTemplatesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const exercise_locale_util_1 = require("../exercises/exercise-locale.util");
const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
let WorkoutTemplatesService = class WorkoutTemplatesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(userId) {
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
    async getById(userId, id) {
        const template = await this.prisma.workoutTemplate.findFirst({
            where: { id, userId },
            include: {
                items: {
                    orderBy: { sortOrder: 'asc' },
                    include: { exercise: true },
                },
            },
        });
        if (!template)
            throw new common_1.NotFoundException('Template not found');
        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
            select: { preferredLanguage: true },
        });
        const locale = (0, exercise_locale_util_1.resolveExerciseLocale)(user.preferredLanguage);
        return {
            id: template.id,
            name: template.name,
            items: template.items.map((item) => ({
                id: item.id,
                exerciseId: item.exerciseId,
                exerciseName: locale === 'ar' && item.exercise.nameAr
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
    async create(userId, dto) {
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
    async update(userId, id, dto) {
        const existing = await this.prisma.workoutTemplate.findFirst({
            where: { id, userId },
        });
        if (!existing)
            throw new common_1.NotFoundException('Template not found');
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
    async duplicate(userId, id) {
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
    async delete(userId, id) {
        const existing = await this.prisma.workoutTemplate.findFirst({
            where: { id, userId },
        });
        if (!existing)
            throw new common_1.NotFoundException('Template not found');
        await this.prisma.workoutTemplate.delete({ where: { id } });
        return { deleted: true };
    }
    async getSchedule(userId) {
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
    async upsertScheduleEntry(userId, weekday, dto) {
        if (dto.templateId) {
            const template = await this.prisma.workoutTemplate.findFirst({
                where: { id: dto.templateId, userId },
            });
            if (!template)
                throw new common_1.NotFoundException('Template not found');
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
};
exports.WorkoutTemplatesService = WorkoutTemplatesService;
exports.WorkoutTemplatesService = WorkoutTemplatesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WorkoutTemplatesService);
//# sourceMappingURL=workout-templates.service.js.map