import { Injectable } from '@nestjs/common';
import { AuthError } from '../common/errors/auth-error';
import { PrismaService } from '../database/prisma.service';
import {
  NotificationItemSchema,
  NotificationsListSchema,
  type NotificationsList,
} from './dto/notification.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    limit = 20,
    cursor?: string,
  ): Promise<NotificationsList> {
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

    const mapped = items.map((item) =>
      NotificationItemSchema.parse({
        id: item.id,
        type: item.type,
        title: item.title,
        body: item.body,
        readAt: item.readAt?.toISOString() ?? null,
        createdAt: item.createdAt.toISOString(),
      }),
    );

    const nextCursor =
      items.length === safeLimit
        ? (items[items.length - 1]?.createdAt.toISOString() ?? null)
        : null;

    return NotificationsListSchema.parse({
      items: mapped,
      unreadCount,
      nextCursor,
    });
  }

  async markRead(userId: string, notificationId: string) {
    const existing = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });
    if (!existing) {
      throw new AuthError('NOT_FOUND', 'Notification not found');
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

  async markAllRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { updated: result.count };
  }
}
