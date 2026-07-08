"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const context_schema_1 = require("../../schemas/context.schema");
const recommendation_schema_1 = require("../../schemas/recommendation.schema");
const registry_1 = require("./registry");
const types = context_schema_1.RecommendationTypeSchema.options;
for (const type of types) {
    (0, registry_1.registerTemplate)({
        requestType: `recommendation.${type}`,
        version: 'v1',
        schema: recommendation_schema_1.RecommendationSchema,
        build(context, params) {
            const situation = params?.situation ?? '';
            const lang = context.languagePreference === 'ar' ? 'Arabic' : 'English';
            const contextBits = [];
            if (context.workoutHistory.known) {
                contextBits.push(`workouts: ${context.workoutHistory.recent.map((w) => w.workoutName).join(', ')}`);
            }
            if (context.nutritionHistory.known) {
                contextBits.push(`nutrition: ${context.nutritionHistory.recent.map((n) => n.foodName).join(', ')}`);
            }
            if (context.recovery.known) {
                contextBits.push(`recovery score: ${context.recovery.latestScore}`);
            }
            if (context.formScores.known) {
                contextBits.push(`form errors: ${context.formScores.recurringErrors.join(', ')}`);
            }
            if (context.goals.primaryGoal) {
                contextBits.push(`goal: ${context.goals.primaryGoal}`);
            }
            if (context.preferences.known) {
                contextBits.push(`preferences: ${JSON.stringify(context.preferences)}`);
            }
            return {
                systemPrompt: `You are Coachak AI, a friendly, motivating, professional fitness coach. Write in ${lang}. Never generic or sarcastic. Reference the user's specific context in your reason.`,
                userPrompt: `Generate a ${type} recommendation. Situation: ${situation}. User context: ${contextBits.join('; ')}. Set type to "${type}".`,
            };
        },
    });
}
//# sourceMappingURL=recommendation.template.js.map