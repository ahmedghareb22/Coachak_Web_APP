"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const auth_error_1 = require("../common/errors/auth-error");
const prisma_service_1 = require("../database/prisma.service");
const notification_dto_1 = require("./dto/notification.dto");
let NotificationsService = class NotificationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(userId, limit = 20, cursor) {
        const safeLimit = Math.min(Math.max(limit, 1), 50);
        const items = await this.prisma.notification.findMany({
            where: {
                userId,
                ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: safeLimit,
        });
        const unreadCount = await this.prisma.notification.count({
            where: { userId, readAt: null },
        });
        const mapped = items.map((item) => notification_dto_1.NotificationItemSchema.parse({
            id: item.id,
            type: item.type,
            title: item.title,
            body: item.body,
            readAt: item.readAt?.toISOString() ?? null,
            createdAt: item.createdAt.toISOString(),
        }));
        const nextCursor = items.length === safeLimit
            ? (items[items.length - 1]?.createdAt.toISOString() ?? null)
            : null;
        return notification_dto_1.NotificationsListSchema.parse({
            items: mapped,
            unreadCount,
            nextCursor,
        });
    }
    async markRead(userId, notificationId) {
        const existing = await this.prisma.notification.findFirst({
            where: { id: notificationId, userId },
        });
        if (!existing) {
            throw new auth_error_1.AuthError('NOT_FOUND', 'Notification not found');
        }
        const updated = await this.prisma.notification.update({
            where: { id: notificationId },
            data: {
                readAt: existing.readAt ?? new Date(),
            },
        });
        return {
            id: updated.id,
            readAt: updated.readAt?.toISOString() ?? new Date().toISOString(),
        };
    }
    async markAllRead(userId) {
        const result = await this.prisma.notification.updateMany({
            where: { userId, readAt: null },
            data: { readAt: new Date() },
        });
        return { updated: result.count };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map