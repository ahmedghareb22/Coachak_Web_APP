"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const plan_schema_1 = require("../../schemas/plan.schema");
const registry_1 = require("./registry");
(0, registry_1.registerTemplate)({
    requestType: 'plan.daily',
    version: 'v1',
    schema: plan_schema_1.DailyPlanSchema,
    build(context, params) {
        const date = params?.date ?? new Date().toISOString().slice(0, 10);
        const lang = context.languagePreference === 'ar' ? 'Arabic' : 'English';
        return {
            systemPrompt: `You are Coachak AI planner. Produce a coherent daily plan in ${lang}. Adapt to recovery (${context.recovery.latestScore}) and streak (${context.streak.currentDays} days).`,
            userPrompt: `Daily plan for ${date}. Goal: ${context.goals.primaryGoal}. Workouts known: ${context.workoutHistory.known}. Nutrition known: ${context.nutritionHistory.known}.`,
        };
    },
});
(0, registry_1.registerTemplate)({
    requestType: 'plan.weekly',
    version: 'v1',
    schema: plan_schema_1.WeeklyPlanSchema,
    build(context, params) {
        const weekOf = params?.weekOf ?? new Date().toISOString().slice(0, 10);
        const lang = context.languagePreference === 'ar' ? 'Arabic' : 'English';
        return {
            systemPrompt: `You are Coachak AI planner. Produce a 7-day internally consistent weekly plan in ${lang}.`,
            userPrompt: `Weekly plan starting ${weekOf}. Goal: ${context.goals.primaryGoal}. Progress metrics: ${JSON.stringify(context.progress.metrics)}.`,
        };
    },
});
//# sourceMappingURL=plan.template.js.map