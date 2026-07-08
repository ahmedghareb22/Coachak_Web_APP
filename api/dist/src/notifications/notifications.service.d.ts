import { PrismaService } from '../database/prisma.service';
import { type NotificationsList } from './dto/notification.dto';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(userId: string, limit?: number, cursor?: string): Promise<NotificationsList>;
    markRead(userId: string, notificationId: string): Promise<{
        id: string;
        readAt: string;
    }>;
    markAllRead(userId: string): Promise<{
        updated: number;
    }>;
}
