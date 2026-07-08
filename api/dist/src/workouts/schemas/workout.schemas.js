"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkoutSummarySchema = exports.SetSaveResultSchema = exports.WorkoutHistoryQuerySchema = exports.CompleteWorkoutSchema = exports.UpdateSessionExercisesSchema = exports.LogSetSchema = exports.CreateWorkoutSchema = void 0;
const zod_1 = require("zod");
exports.CreateWorkoutSchema = zod_1.z.object({
    workoutName: zod_1.z.string().optional(),
    templateId: zod_1.z.string().uuid().optional(),
    exerciseIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    force: zod_1.z.boolean().optional().default(false),
});
exports.LogSetSchema = zod_1.z.object({
    exerciseId: zod_1.z.string().uuid(),
    reps: zod_1.z.number().int().min(1),
    weight: zod_1.z.number().min(0).optional().default(0),
    notes: zod_1.z.string().max(500).optional(),
});
exports.UpdateSessionExercisesSchema = zod_1.z.object({
    addExerciseIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    removeExerciseIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    order: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
exports.CompleteWorkoutSchema = zod_1.z.object({
    workoutName: zod_1.z.string().optional(),
});
exports.WorkoutHistoryQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    pageSize: zod_1.z.coerce.number().int().min(1).max(50).default(20),
});
exports.SetSaveResultSchema = zod_1.z.object({
    set: zod_1.z.object({
        id: zod_1.z.string().uuid(),
        exerciseId: zod_1.z.string().uuid(),
        reps: zod_1.z.number(),
        weight: zod_1.z.number(),
        setOrder: zod_1.z.number(),
    }),
    newPersonalRecords: zod_1.z.array(zod_1.z.object({
        metric: zod_1.z.enum(['max_weight', 'max_reps', 'max_set_volume']),
        value: zod_1.z.number(),
        previousValue: zod_1.z.number().nullable(),
    })),
});
exports.WorkoutSummarySchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    durationMinutes: zod_1.z.number(),
    exerciseCount: zod_1.z.number(),
    setCount: zod_1.z.number(),
    totalVolume: zod_1.z.number(),
});
//# sourceMappingURL=workout.schemas.js.map