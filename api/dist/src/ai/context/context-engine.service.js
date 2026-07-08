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
exports.ContextEngineService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const redis_service_1 = require("../../redis/redis.service");
const context_schema_1 = require("../schemas/context.schema");
const profile_source_1 = require("./sources/profile.source");
const workout_source_1 = require("./sources/workout.source");
const nutrition_source_1 = require("./sources/nutrition.source");
const recovery_source_1 = require("./sources/recovery.source");
const form_source_1 = require("./sources/form.source");
const habits_source_1 = require("./sources/habits.source");
let ContextEngineService = class ContextEngineService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async assembleContext(userId, languagePreference = 'ar', memory = []) {
        const cacheKey = `context:${userId}`;
        const cached = await this.redis.getJson(cacheKey);
        if (cached && cached.memory.length === memory.length) {
            return cached;
        }
        const [profile, workoutHistory, streak, nutritionHistory, recovery, formScores, preferences,] = await Promise.all([
            (0, profile_source_1.getProfile)(this.prisma, userId),
            (0, workout_source_1.getWorkoutHistory)(this.prisma, userId),
            (0, workout_source_1.getStreakDays)(this.prisma, userId),
            (0, nutrition_source_1.getNutritionHistory)(this.prisma, userId),
            (0, recovery_source_1.getRecovery)(this.prisma, userId),
            (0, form_source_1.getFormScores)(this.prisma, userId),
            (0, habits_source_1.getPreferences)(this.prisma, userId),
        ]);
        const workoutsLast30 = await this.prisma.workout.count({
            where: {
                userId,
                createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            },
        });
        const avgFormScore = formScores.recent.length > 0
            ? formScores.recent.reduce((s, f) => s + f.score, 0) / formScores.recent.length
            : 0;
        const context = {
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
                known: workoutHistory.known || formScores.known || nutritionHistory.known,
            },
            formScores,
            preferences,
            memory,
            assembledAt: new Date().toISOString(),
        };
        const validated = context_schema_1.ContextObjectSchema.parse(context);
        await this.redis.setJson(cacheKey, validated, 30);
        return validated;
    }
    async invalidate(userId) {
        await this.redis.del(`context:${userId}`);
    }
};
exports.ContextEngineService = ContextEngineService;
exports.ContextEngineService = ContextEngineService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], ContextEngineService);
//# sourceMappingURL=context-engine.service.js.map