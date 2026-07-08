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
exports.PersonalRecordsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../database/prisma.service");
const volume_util_1 = require("./volume.util");
let PersonalRecordsService = class PersonalRecordsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async evaluateOnSetSave(userId, exerciseId, reps, weight, sourceWorkoutId, sourceSetId) {
        const candidates = [
            { metric: client_1.PersonalRecordMetric.max_weight, value: weight },
            { metric: client_1.PersonalRecordMetric.max_reps, value: reps },
            {
                metric: client_1.PersonalRecordMetric.max_set_volume,
                value: (0, volume_util_1.calculateSetVolume)(reps, weight),
            },
        ];
        const results = [];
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
    async list(userId, exerciseId) {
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
        const grouped = new Map();
        for (const record of records) {
            const name = locale === 'ar' && record.exercise.nameAr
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
    metricUnit(metric) {
        switch (metric) {
            case client_1.PersonalRecordMetric.max_reps:
                return 'reps';
            default:
                return 'kg';
        }
    }
};
exports.PersonalRecordsService = PersonalRecordsService;
exports.PersonalRecordsService = PersonalRecordsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PersonalRecordsService);
//# sourceMappingURL=personal-records.service.js.map