"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeeklyPlanSchema = exports.DailyPlanSchema = exports.MealSchema = void 0;
const zod_1 = require("zod");
exports.MealSchema = zod_1.z.object({
    mealType: zod_1.z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
    description: zod_1.z.string(),
    calories: zod_1.z.number().nonnegative(),
    protein: zod_1.z.number().nonnegative(),
});
exports.DailyPlanSchema = zod_1.z.object({
    date: zod_1.z.string(),
    workout: zod_1.z
        .object({
        title: zod_1.z.string(),
        focus: zod_1.z.string(),
        items: zod_1.z.array(zod_1.z.string()),
    })
        .nullable(),
    meals: zod_1.z.array(exports.MealSchema),
    hydration: zod_1.z.object({ targetMl: zod_1.z.number().int().positive() }),
    recovery: zod_1.z.object({ sleepTarget: zod_1.z.string(), notes: zod_1.z.string() }),
    tasks: zod_1.z.array(zod_1.z.string()),
});
exports.WeeklyPlanSchema = zod_1.z.object({
    weekOf: zod_1.z.string(),
    focus: zod_1.z.string(),
    days: zod_1.z.array(exports.DailyPlanSchema).length(7),
});
//# sourceMappingURL=plan.schema.js.map