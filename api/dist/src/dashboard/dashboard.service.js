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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const recovery_source_1 = require("../ai/context/sources/recovery.source");
const workout_source_1 = require("../ai/context/sources/workout.source");
const date_range_util_1 = require("./date-range.util");
const targets_util_1 = require("./targets.util");
const dashboard_summary_schema_1 = require("./schemas/dashboard-summary.schema");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary(userId) {
        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
        });
        const { start: todayStart, end: todayEnd } = (0, date_range_util_1.getTodayRange)();
        const { start: weekStart, end: weekEnd } = (0, date_range_util_1.getWeekRange)();
        const [todayNutrition, todayWorkouts, weekWorkouts, recovery, streak, hydrationHabit,] = await Promise.all([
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
            (0, recovery_source_1.getRecovery)(this.prisma, userId),
            (0, workout_source_1.getStreakDays)(this.prisma, userId),
            this.prisma.habit.findFirst({
                where: { userId, habitType: 'hydration' },
                orderBy: { date: 'desc' },
            }),
        ]);
        const caloriesCurrent = todayNutrition.reduce((sum, log) => sum + Number(log.calories ?? 0), 0);
        const proteinCurrent = todayNutrition.reduce((sum, log) => sum + Number(log.protein ?? 0), 0);
        const calorieTarget = (0, targets_util_1.calculateCalorieTarget)(user);
        const proteinTarget = (0, targets_util_1.calculateProteinTarget)(user);
        const weeklyTarget = (0, targets_util_1.calculateWeeklyWorkoutTarget)(user);
        void (0, targets_util_1.calculateHydrationTarget)(user, hydrationHabit);
        const weekWorkoutDays = new Set(weekWorkouts.map((w) => w.createdAt.toISOString().slice(0, 10)));
        const summary = {
            greeting: {
                name: user.fullName,
                partOfDay: (0, date_range_util_1.getPartOfDay)(),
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
                trend: recovery.trend,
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
        return dashboard_summary_schema_1.DashboardSummarySchema.parse(summary);
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map