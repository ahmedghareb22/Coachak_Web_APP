"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardSummarySchema = exports.MetricProgressSchema = void 0;
const zod_1 = require("zod");
exports.MetricProgressSchema = zod_1.z.object({
    current: zod_1.z.number().nonnegative(),
    target: zod_1.z.number().nonnegative().nullable(),
    unit: zod_1.z.string(),
    known: zod_1.z.boolean(),
});
exports.DashboardSummarySchema = zod_1.z.object({
    greeting: zod_1.z.object({
        name: zod_1.z.string().nullable(),
        partOfDay: zod_1.z.enum(['morning', 'afternoon', 'evening']),
    }),
    calories: exports.MetricProgressSchema,
    protein: exports.MetricProgressSchema,
    workouts: zod_1.z.object({
        completedToday: zod_1.z.number().int().nonnegative(),
        completedThisWeek: zod_1.z.number().int().nonnegative(),
        weeklyTarget: zod_1.z.number().int().nonnegative(),
        known: zod_1.z.boolean(),
    }),
    recovery: zod_1.z.object({
        latestScore: zod_1.z.number().nullable(),
        trend: zod_1.z.enum(['up', 'down', 'flat']).nullable(),
        known: zod_1.z.boolean(),
    }),
    weeklyGoal: exports.MetricProgressSchema,
    streak: zod_1.z.object({
        currentDays: zod_1.z.number().int().nonnegative(),
        known: zod_1.z.boolean(),
    }),
    generatedAt: zod_1.z.string().datetime(),
});
//# sourceMappingURL=dashboard-summary.schema.js.map