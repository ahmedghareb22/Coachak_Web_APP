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
exports.WorkoutsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../database/prisma.service");
const exercise_locale_util_1 = require("../exercises/exercise-locale.util");
const personal_records_service_1 = require("./personal-records.service");
const volume_util_1 = require("./volume.util");
const STALE_MS = 24 * 60 * 60 * 1000;
let WorkoutsService = class WorkoutsService {
    prisma;
    personalRecords;
    constructor(prisma, personalRecords) {
        this.prisma = prisma;
        this.personalRecords = personalRecords;
    }
    async abandonStale(userId) {
        const cutoff = new Date(Date.now() - STALE_MS);
        await this.prisma.workout.updateMany({
            where: {
                userId,
                status: client_1.WorkoutStatus.in_progress,
                startedAt: { lt: cutoff },
            },
            data: { status: client_1.WorkoutStatus.abandoned },
        });
    }
    async getActive(userId) {
        await this.abandonStale(userId);
        const workout = await this.prisma.workout.findFirst({
            where: { userId, status: client_1.WorkoutStatus.in_progress },
            orderBy: { startedAt: 'desc' },
        });
        if (!workout)
            return { workout: null };
        const session = await this.buildSessionView(userId, workout.id);
        return { workout: session };
    }
    async create(userId, dto) {
        await this.abandonStale(userId);
        const existing = await this.prisma.workout.findFirst({
            where: { userId, status: client_1.WorkoutStatus.in_progress },
        });
        if (existing && !dto.force) {
            throw new common_1.ConflictException({
                code: 'ACTIVE_SESSION_EXISTS',
                activeWorkoutId: existing.id,
            });
        }
        if (existing && dto.force) {
            await this.prisma.workout.update({
                where: { id: existing.id },
                data: { status: client_1.WorkoutStatus.abandoned },
            });
        }
        let plannedExerciseIds = dto.exerciseIds ?? [];
        let workoutName = dto.workoutName;
        let templateId = dto.templateId;
        if (dto.templateId) {
            const template = await this.prisma.workoutTemplate.findFirst({
                where: { id: dto.templateId, userId },
                include: { items: { orderBy: { sortOrder: 'asc' } } },
            });
            if (!template)
                throw new common_1.NotFoundException('Template not found');
            plannedExerciseIds = template.items.map((item) => item.exerciseId);
            workoutName = workoutName ?? template.name;
            templateId = template.id;
        }
        const workout = await this.prisma.workout.create({
            data: {
                userId,
                workoutName: workoutName ?? 'Workout',
                status: client_1.WorkoutStatus.in_progress,
                templateId,
                plannedExerciseIds,
            },
        });
        return this.buildSessionView(userId, workout.id);
    }
    async getById(userId, workoutId) {
        const workout = await this.prisma.workout.findFirst({
            where: { id: workoutId, userId },
        });
        if (!workout)
            throw new common_1.NotFoundException('Workout not found');
        return this.buildSessionView(userId, workoutId);
    }
    async logSet(userId, workoutId, dto) {
        const workout = await this.requireInProgress(userId, workoutId);
        const maxOrder = await this.prisma.workoutSet.aggregate({
            where: { workoutId, exerciseId: dto.exerciseId },
            _max: { setOrder: true },
        });
        const setOrder = (maxOrder._max.setOrder ?? 0) + 1;
        const set = await this.prisma.workoutSet.create({
            data: {
                workoutId,
                exerciseId: dto.exerciseId,
                reps: dto.reps,
                weight: dto.weight,
                setOrder,
                notes: dto.notes,
            },
        });
        if (!workout.plannedExerciseIds.includes(dto.exerciseId)) {
            await this.prisma.workout.update({
                where: { id: workoutId },
                data: {
                    plannedExerciseIds: {
                        push: dto.exerciseId,
                    },
                },
            });
        }
        const newPersonalRecords = await this.personalRecords.evaluateOnSetSave(userId, dto.exerciseId, dto.reps, dto.weight, workoutId, set.id);
        return {
            set: {
                id: set.id,
                exerciseId: dto.exerciseId,
                reps: dto.reps,
                weight: dto.weight,
                setOrder,
            },
            newPersonalRecords,
        };
    }
    async updateExercises(userId, workoutId, dto) {
        const workout = await this.requireInProgress(userId, workoutId);
        let planned = [...workout.plannedExerciseIds];
        if (dto.removeExerciseIds?.length) {
            planned = planned.filter((id) => !dto.removeExerciseIds.includes(id));
        }
        if (dto.addExerciseIds?.length) {
            for (const id of dto.addExerciseIds) {
                if (!planned.includes(id))
                    planned.push(id);
            }
        }
        if (dto.order?.length) {
            planned = dto.order;
        }
        await this.prisma.workout.update({
            where: { id: workoutId },
            data: { plannedExerciseIds: planned },
        });
        return this.buildSessionView(userId, workoutId);
    }
    async complete(userId, workoutId, dto) {
        const workout = await this.requireInProgress(userId, workoutId);
        const sets = await this.prisma.workoutSet.findMany({
            where: { workoutId },
        });
        const completedAt = new Date();
        const durationMinutes = Math.max(1, Math.round((completedAt.getTime() - workout.startedAt.getTime()) / 60000));
        const totalVolume = (0, volume_util_1.calculateWorkoutVolume)(sets);
        const exerciseIds = new Set(sets.map((s) => s.exerciseId).filter(Boolean));
        const prCount = await this.prisma.personalRecord.count({
            where: { userId, sourceWorkoutId: workoutId },
        });
        await this.prisma.workout.update({
            where: { id: workoutId },
            data: {
                status: client_1.WorkoutStatus.completed,
                completedAt,
                durationMinutes,
                caloriesBurned: this.estimateCalories(durationMinutes),
                workoutName: dto.workoutName ?? workout.workoutName,
            },
        });
        return {
            id: workoutId,
            durationMinutes,
            exerciseCount: exerciseIds.size,
            setCount: sets.length,
            totalVolume,
            caloriesBurned: this.estimateCalories(durationMinutes),
            personalRecordsAchieved: prCount,
        };
    }
    async abandon(userId, workoutId) {
        await this.requireInProgress(userId, workoutId);
        await this.prisma.workout.update({
            where: { id: workoutId },
            data: { status: client_1.WorkoutStatus.abandoned },
        });
        return { id: workoutId, status: client_1.WorkoutStatus.abandoned };
    }
    async listHistory(userId, query) {
        const where = { userId, status: client_1.WorkoutStatus.completed };
        const skip = (query.page - 1) * query.pageSize;
        const [total, workouts] = await Promise.all([
            this.prisma.workout.count({ where }),
            this.prisma.workout.findMany({
                where,
                orderBy: { completedAt: 'desc' },
                skip,
                take: query.pageSize,
                include: { sets: true },
            }),
        ]);
        return {
            items: workouts.map((w) => ({
                id: w.id,
                workoutName: w.workoutName,
                completedAt: w.completedAt?.toISOString() ?? w.createdAt.toISOString(),
                durationMinutes: w.durationMinutes ?? 0,
                setCount: w.sets.length,
                totalVolume: (0, volume_util_1.calculateWorkoutVolume)(w.sets),
                exerciseCount: new Set(w.sets.map((s) => s.exerciseId)).size,
            })),
            page: query.page,
            pageSize: query.pageSize,
            total,
            totalPages: Math.ceil(total / query.pageSize) || 0,
        };
    }
    async requireInProgress(userId, workoutId) {
        const workout = await this.prisma.workout.findFirst({
            where: { id: workoutId, userId },
        });
        if (!workout)
            throw new common_1.NotFoundException('Workout not found');
        if (workout.status !== client_1.WorkoutStatus.in_progress) {
            throw new common_1.ConflictException('Workout is not in progress');
        }
        return workout;
    }
    estimateCalories(durationMinutes) {
        return Math.round(durationMinutes * 7);
    }
    async buildSessionView(userId, workoutId) {
        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
            select: { preferredLanguage: true },
        });
        const locale = (0, exercise_locale_util_1.resolveExerciseLocale)(user.preferredLanguage);
        const workout = await this.prisma.workout.findFirstOrThrow({
            where: { id: workoutId, userId },
            include: {
                sets: { orderBy: [{ exerciseId: 'asc' }, { setOrder: 'asc' }] },
                template: {
                    include: { items: { orderBy: { sortOrder: 'asc' } } },
                },
            },
        });
        const exerciseIds = [
            ...new Set([
                ...workout.plannedExerciseIds,
                ...workout.sets
                    .map((s) => s.exerciseId)
                    .filter((id) => Boolean(id)),
            ]),
        ];
        const exercises = await this.prisma.exercise.findMany({
            where: { id: { in: exerciseIds } },
        });
        const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
        const templateDefaults = new Map(workout.template?.items.map((item) => [item.exerciseId, item]) ?? []);
        const grouped = exerciseIds.map((exerciseId) => {
            const exercise = exerciseMap.get(exerciseId);
            const name = locale === 'ar' && exercise?.nameAr
                ? exercise.nameAr
                : (exercise?.name ?? '');
            const defaults = templateDefaults.get(exerciseId);
            return {
                exerciseId,
                name,
                exerciseAvailable: Boolean(exercise),
                sets: workout.sets
                    .filter((s) => s.exerciseId === exerciseId)
                    .map((s) => ({
                    id: s.id,
                    reps: s.reps ?? 0,
                    weight: Number(s.weight ?? 0),
                    setOrder: s.setOrder ?? 0,
                })),
                plannedDefaults: defaults
                    ? {
                        sets: defaults.defaultSets ?? undefined,
                        reps: defaults.defaultReps ?? undefined,
                        weight: defaults.defaultWeight
                            ? Number(defaults.defaultWeight)
                            : undefined,
                    }
                    : undefined,
            };
        });
        return {
            id: workout.id,
            workoutName: workout.workoutName,
            status: workout.status,
            startedAt: workout.startedAt.toISOString(),
            completedAt: workout.completedAt?.toISOString() ?? null,
            durationMinutes: workout.durationMinutes,
            totalVolume: (0, volume_util_1.calculateWorkoutVolume)(workout.sets),
            exercises: grouped,
        };
    }
};
exports.WorkoutsService = WorkoutsService;
exports.WorkoutsService = WorkoutsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        personal_records_service_1.PersonalRecordsService])
], WorkoutsService);
//# sourceMappingURL=workouts.service.js.map