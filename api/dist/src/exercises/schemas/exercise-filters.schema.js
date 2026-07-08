"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExerciseDetailSchema = exports.ExerciseListResponseSchema = exports.ExerciseListItemSchema = exports.ExerciseFiltersSchema = void 0;
const zod_1 = require("zod");
exports.ExerciseFiltersSchema = zod_1.z.object({
    search: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
    muscleGroup: zod_1.z.string().optional(),
    difficulty: zod_1.z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    favoritesOnly: zod_1.z
        .union([zod_1.z.boolean(), zod_1.z.string()])
        .optional()
        .transform((v) => v === true || v === 'true'),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    pageSize: zod_1.z.coerce.number().int().min(1).max(50).default(20),
});
exports.ExerciseListItemSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    name: zod_1.z.string(),
    category: zod_1.z.string().nullable(),
    muscleGroup: zod_1.z.string().nullable(),
    difficulty: zod_1.z.string().nullable(),
    isFavorite: zod_1.z.boolean(),
    equipmentWarning: zod_1.z.boolean().optional(),
});
exports.ExerciseListResponseSchema = zod_1.z.object({
    items: zod_1.z.array(exports.ExerciseListItemSchema),
    page: zod_1.z.number(),
    pageSize: zod_1.z.number(),
    total: zod_1.z.number(),
    totalPages: zod_1.z.number(),
});
exports.ExerciseDetailSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    name: zod_1.z.string(),
    category: zod_1.z.string().nullable(),
    muscleGroup: zod_1.z.string().nullable(),
    targetedMuscles: zod_1.z.array(zod_1.z.string()),
    difficulty: zod_1.z.string().nullable(),
    instructions: zod_1.z.string().nullable(),
    commonMistakes: zod_1.z.string().nullable(),
    equipment: zod_1.z.array(zod_1.z.string()),
    mediaUrl: zod_1.z.string().nullable(),
    isFavorite: zod_1.z.boolean(),
    equipmentWarning: zod_1.z.boolean(),
    injuryWarning: zod_1.z.boolean(),
});
//# sourceMappingURL=exercise-filters.schema.js.map