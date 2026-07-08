'use client';

import { BellRing } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/features/dashboard/api/use-notifications';

type NotificationsCenterProps = {
  trigger?: React.ReactNode;
};

export function NotificationsCenter({ trigger }: NotificationsCenterProps) {
  const t = useTranslations('dashboard.notifications');
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications.data?.unreadCount ?? 0;

  return (
    <Drawer>
      <DrawerTrigger asChild>
        {trigger ?? (
          <Button variant="icon" size="icon" aria-label={t('open')}>
            <span className="relative">
              <BellRing className="size-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="new"
                  className="absolute -end-1 -top-1 min-w-5 px-1 text-[10px]"
                >
                  {unreadCount}
                </Badge>
              )}
            </span>
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent side="end" className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">{t('title')}</h2>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markAllRead.mutate()}
              >
                {t('markAllRead')}
              </Button>
            )}
            <DrawerClose asChild>
              <Button variant="ghost" size="sm">
                {t('close')}
              </Button>
            </DrawerClose>
          </div>
        </div>

        {notifications.isLoading && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {!notifications.isLoading && notifications.data?.items.length === 0 && (
          <p className="text-sm text-text-secondary">{t('emptyDescription')}</p>
        )}

        <ul className="flex flex-col gap-3">
          {notifications.data?.items.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-border bg-surface p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-text">{item.title}</p>
                  {item.body && (
                    <p className="text-sm text-text-secondary">{item.body}</p>
                  )}
                </div>
                {!item.readAt && (
                  <Badge variant="new">{t('unread')}</Badge>
                )}
              </div>
              {!item.readAt && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => markRead.mutate(item.id)}
                >
                  {t('markRead')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  );
}
