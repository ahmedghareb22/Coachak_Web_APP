"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsListSchema = exports.NotificationItemSchema = exports.NotificationTypeSchema = void 0;
const zod_1 = require("zod");
exports.NotificationTypeSchema = zod_1.z.enum([
    'plan_update',
    'reminder',
    'achievement',
    'system',
]);
exports.NotificationItemSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    type: exports.NotificationTypeSchema,
    title: zod_1.z.string(),
    body: zod_1.z.string().nullable(),
    readAt: zod_1.z.string().datetime().nullable(),
    createdAt: zod_1.z.string().datetime(),
});
exports.NotificationsListSchema = zod_1.z.object({
    items: zod_1.z.array(exports.NotificationItemSchema),
    unreadCount: zod_1.z.number().int().nonnegative(),
    nextCursor: zod_1.z.string().datetime().nullable(),
});
//# sourceMappingURL=notification.dto.js.map