import { z } from 'zod';
export declare const NotificationTypeSchema: z.ZodEnum<{
    achievement: "achievement";
    reminder: "reminder";
    plan_update: "plan_update";
    system: "system";
}>;
export declare const NotificationItemSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<{
        achievement: "achievement";
        reminder: "reminder";
        plan_update: "plan_update";
        system: "system";
    }>;
    title: z.ZodString;
    body: z.ZodNullable<z.ZodString>;
    readAt: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
}, z.core.$strip>;
export declare const NotificationsListSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            achievement: "achievement";
            reminder: "reminder";
            plan_update: "plan_update";
            system: "system";
        }>;
        title: z.ZodString;
        body: z.ZodNullable<z.ZodString>;
        readAt: z.ZodNullable<z.ZodString>;
        createdAt: z.ZodString;
    }, z.core.$strip>>;
    unreadCount: z.ZodNumber;
    nextCursor: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export type NotificationItem = z.infer<typeof NotificationItemSchema>;
export type NotificationsList = z.infer<typeof NotificationsListSchema>;
