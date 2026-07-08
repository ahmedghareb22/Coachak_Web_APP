import { DailyPlanSchema, WeeklyPlanSchema } from '../../schemas/plan.schema';
import { registerTemplate } from './registry';

registerTemplate({
  requestType: 'plan.daily',
  version: 'v1',
  schema: DailyPlanSchema,
  build(context, params) {
    const date =
      (params?.date as string) ?? new Date().toISOString().slice(0, 10);
    const lang = context.languagePreference === 'ar' ? 'Arabic' : 'English';
    return {
      systemPrompt: `You are Coachak AI planner. Produce a coherent daily plan in ${lang}. Adapt to recovery (${context.recovery.latestScore}) and streak (${context.streak.currentDays} days).`,
      userPrompt: `Daily plan for ${date}. Goal: ${context.goals.primaryGoal}. Workouts known: ${context.workoutHistory.known}. Nutrition known: ${context.nutritionHistory.known}.`,
    };
  },
});

registerTemplate({
  requestType: 'plan.weekly',
  version: 'v1',
  schema: WeeklyPlanSchema,
  build(context, params) {
    const weekOf =
      (params?.weekOf as string) ?? new Date().toISOString().slice(0, 10);
    const lang = context.languagePreference === 'ar' ? 'Arabic' : 'English';
    return {
      systemPrompt: `You are Coachak AI planner. Produce a 7-day internally consistent weekly plan in ${lang}.`,
      userPrompt: `Weekly plan starting ${weekOf}. Goal: ${context.goals.primaryGoal}. Progress metrics: ${JSON.stringify(context.progress.metrics)}.`,
    };
  },
});
