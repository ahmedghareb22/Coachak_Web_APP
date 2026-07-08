"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VisionSessionListQuerySchema = exports.CreateVisionSessionSchema = void 0;
const zod_1 = require("zod");
const vision_constants_1 = require("./vision.constants");
const TopErrorSchema = zod_1.z.object({
    code: zod_1.z.string().min(1),
    severity: zod_1.z.enum(vision_constants_1.SEVERITIES),
    occurrences: zod_1.z.number().int().min(1),
});
exports.CreateVisionSessionSchema = zod_1.z
    .object({
    exerciseKey: zod_1.z.enum(vision_constants_1.SUPPORTED_EXERCISE_KEYS),
    trackingMode: zod_1.z.enum(vision_constants_1.TRACKING_MODES),
    repCount: zod_1.z.number().int().min(0).nullable().optional(),
    holdSeconds: zod_1.z.number().int().min(0).nullable().optional(),
    score: zod_1.z.number().int().min(0).max(100).optional(),
    durationSeconds: zod_1.z.number().int().min(0),
    aborted: zod_1.z.boolean().optional().default(false),
    lowConfidence: zod_1.z.boolean().optional().default(false),
    topErrors: zod_1.z.array(TopErrorSchema).max(vision_constants_1.MAX_TOP_ERRORS).optional().default([]),
})
    .superRefine((data, ctx) => {
    if (data.trackingMode === 'reps') {
        if (data.repCount === null || data.repCount === undefined) {
            ctx.addIssue({
                code: 'custom',
                path: ['repCount'],
                message: 'repCount is required when trackingMode is reps',
            });
        }
        if (data.holdSeconds !== null && data.holdSeconds !== undefined) {
            ctx.addIssue({
                code: 'custom',
                path: ['holdSeconds'],
                message: 'holdSeconds must be null or omitted when trackingMode is reps',
            });
        }
    }
    if (data.trackingMode === 'hold') {
        if (data.holdSeconds === null || data.holdSeconds === undefined) {
            ctx.addIssue({
                code: 'custom',
                path: ['holdSeconds'],
                message: 'holdSeconds is required when trackingMode is hold',
            });
        }
        if (data.repCount !== null && data.repCount !== undefined) {
            ctx.addIssue({
                code: 'custom',
                path: ['repCount'],
                message: 'repCount must be null or omitted when trackingMode is hold',
            });
        }
    }
});
exports.VisionSessionListQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    pageSize: zod_1.z.coerce.number().int().min(1).max(50).default(20),
    exerciseKey: zod_1.z.enum(vision_constants_1.SUPPORTED_EXERCISE_KEYS).optional(),
});
//# sourceMappingURL=create-vision-session.schema.js.map