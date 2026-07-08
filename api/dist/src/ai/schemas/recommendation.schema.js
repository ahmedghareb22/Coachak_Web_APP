"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationSchema = void 0;
const zod_1 = require("zod");
const context_schema_1 = require("./context.schema");
exports.RecommendationSchema = zod_1.z.object({
    type: context_schema_1.RecommendationTypeSchema,
    recommendation: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(1),
    suggestedAction: zod_1.z.string().min(1),
    confidence: zod_1.z.number().min(0).max(1).optional(),
});
//# sourceMappingURL=recommendation.schema.js.map