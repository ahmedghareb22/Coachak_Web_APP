"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PersonalRecordListSchema = exports.PersonalRecordGroupSchema = exports.PersonalRecordEntrySchema = exports.PersonalRecordMetricSchema = void 0;
const zod_1 = require("zod");
exports.PersonalRecordMetricSchema = zod_1.z.enum([
    'max_weight',
    'max_reps',
    'max_set_volume',
]);
exports.PersonalRecordEntrySchema = zod_1.z.object({
    metric: exports.PersonalRecordMetricSchema,
    value: zod_1.z.number(),
    unit: zod_1.z.string(),
    achievedAt: zod_1.z.string(),
});
exports.PersonalRecordGroupSchema = zod_1.z.object({
    exerciseId: zod_1.z.string().uuid(),
    exerciseName: zod_1.z.string(),
    records: zod_1.z.array(exports.PersonalRecordEntrySchema),
});
exports.PersonalRecordListSchema = zod_1.z.object({
    items: zod_1.z.array(exports.PersonalRecordGroupSchema),
});
//# sourceMappingURL=personal-record.schema.js.map