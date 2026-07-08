import { z } from 'zod';

export const NotificationTypeSchema = z.enum([
  'plan_update',
  'reminder',
  'achievement',
  'system',
]);

export const NotificationItemSchema = z.object({
  id: z.string().uuid(),
  type: NotificationTypeSchema,
  title: z.string(),
  body: z.string().nullable(),
  readAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export const NotificationsListSchema = z.object({
  items: z.array(NotificationItemSchema),
  unreadCount: z.number().int().nonnegative(),
  nextCursor: z.string().datetime().nullable(),
});

export type NotificationItem = z.infer<typeof NotificationItemSchema>;
export type NotificationsList = z.infer<typeof NotificationsListSchema>;
