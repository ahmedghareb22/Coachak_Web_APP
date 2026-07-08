"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateVisionSessionResponseSchema = exports.VisionSessionListResponseSchema = exports.VisionSessionListItemSchema = exports.VisionSessionSummarySchema = exports.VisionSessionTopErrorSchema = void 0;
const zod_1 = require("zod");
const vision_constants_1 = require("./vision.constants");
exports.VisionSessionTopErrorSchema = zod_1.z.object({
    code: zod_1.z.string(),
    severity: zod_1.z.enum(vision_constants_1.SEVERITIES),
    occurrences: zod_1.z.number().int().min(1),
});
exports.VisionSessionSummarySchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    exerciseKey: zod_1.z.enum(vision_constants_1.SUPPORTED_EXERCISE_KEYS),
    exerciseId: zod_1.z.string().uuid().nullable(),
    trackingMode: zod_1.z.enum(vision_constants_1.TRACKING_MODES),
    repCount: zod_1.z.number().int().nullable(),
    holdSeconds: zod_1.z.number().int().nullable(),
    score: zod_1.z.number().nullable(),
    durationSeconds: zod_1.z.number().int(),
    aborted: zod_1.z.boolean(),
    lowConfidence: zod_1.z.boolean(),
    topErrors: zod_1.z.array(exports.VisionSessionTopErrorSchema),
    createdAt: zod_1.z.string().datetime(),
});
exports.VisionSessionListItemSchema = exports.VisionSessionSummarySchema.omit({
    topErrors: true,
    exerciseId: true,
});
exports.VisionSessionListResponseSchema = zod_1.z.object({
    items: zod_1.z.array(exports.VisionSessionListItemSchema),
    page: zod_1.z.number(),
    pageSize: zod_1.z.number(),
    total: zod_1.z.number(),
});
exports.CreateVisionSessionResponseSchema = zod_1.z.object({
    session: exports.VisionSessionSummarySchema,
});
//# sourceMappingURL=vision-session-view.schema.js.map