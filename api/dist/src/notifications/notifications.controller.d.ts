import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(user: AuthenticatedUser, limit?: string, cursor?: string): Promise<{
        success: boolean;
        data: {
            items: {
                id: string;
                type: "achievement" | "reminder" | "plan_update" | "system";
                title: string;
                body: string | null;
                readAt: string | null;
                createdAt: string;
            }[];
            unreadCount: number;
            nextCursor: string | null;
        };
    }>;
    markRead(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            readAt: string;
        };
    }>;
    markAllRead(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            updated: number;
        };
    }>;
}
