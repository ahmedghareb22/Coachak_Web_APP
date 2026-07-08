"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeekdayParamSchema = exports.UpsertScheduleSchema = exports.UpdateTemplateSchema = exports.CreateTemplateSchema = exports.TemplateItemInputSchema = void 0;
const zod_1 = require("zod");
exports.TemplateItemInputSchema = zod_1.z.object({
    exerciseId: zod_1.z.string().uuid(),
    sortOrder: zod_1.z.number().int().min(0),
    defaultSets: zod_1.z.number().int().min(1).optional(),
    defaultReps: zod_1.z.number().int().min(1).optional(),
    defaultWeight: zod_1.z.number().min(0).optional(),
});
exports.CreateTemplateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    items: zod_1.z.array(exports.TemplateItemInputSchema).min(1),
});
exports.UpdateTemplateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    items: zod_1.z.array(exports.TemplateItemInputSchema).optional(),
});
exports.UpsertScheduleSchema = zod_1.z.object({
    templateId: zod_1.z.string().uuid().nullable(),
});
exports.WeekdayParamSchema = zod_1.z.enum([
    'sun',
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat',
]);
//# sourceMappingURL=template.schemas.js.map