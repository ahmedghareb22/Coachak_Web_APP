"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOnboardingSchema = exports.UpdateProfileSchema = void 0;
const zod_1 = require("zod");
exports.UpdateProfileSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(1).max(100).optional(),
    age: zod_1.z.number().int().min(13).max(120).optional(),
    gender: zod_1.z.string().optional(),
    heightCm: zod_1.z.number().int().min(50).max(260).optional(),
    weightKg: zod_1.z.number().min(20).max(400).optional(),
    goal: zod_1.z.string().optional(),
    activityLevel: zod_1.z.string().optional(),
    fitnessLevel: zod_1.z.string().optional(),
    preferredLanguage: zod_1.z.enum(['ar', 'en']).optional(),
});
exports.UpdateOnboardingSchema = zod_1.z.object({
    goal: zod_1.z.string().optional(),
    experienceLevel: zod_1.z.string().optional(),
    equipment: zod_1.z.array(zod_1.z.string()).optional(),
    workoutDays: zod_1.z.array(zod_1.z.string()).optional(),
    dietaryPreferences: zod_1.z.array(zod_1.z.string()).optional(),
    allergies: zod_1.z.array(zod_1.z.string()).optional(),
    injuries: zod_1.z.array(zod_1.z.string()).optional(),
});
//# sourceMappingURL=user.schema.js.map