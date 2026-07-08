'use client';

import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/lib/i18n/navigation';
import {
  MOBILE_NAV_IDS,
  NAV_DESTINATIONS,
} from '@/config/navigation';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
} from '@/components/ui/drawer';

export function MobileNav() {
  const t = useTranslations('nav');
  const tA11y = useTranslations('a11y');
  const pathname = usePathname();

  const mobileItems = NAV_DESTINATIONS.filter((item) =>
    (MOBILE_NAV_IDS as readonly string[]).includes(item.id),
  );

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-surface px-2 py-2 lg:hidden">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                'flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-md px-2 text-xs',
                active ? 'text-primary' : 'text-text-secondary',
              )}
            >
              <Icon className="size-6" aria-hidden />
              <span>{t(item.labelKey as never)}</span>
            </Link>
          );
        })}
      </nav>

      <Drawer>
        <DrawerTrigger asChild>
          <Button
            variant="icon"
            size="icon"
            className="fixed bottom-20 end-4 z-50 lg:hidden"
            aria-label={tA11y('openMenu')}
          >
            <Menu className="size-5" />
          </Button>
        </DrawerTrigger>
        <DrawerContent side="bottom" className="p-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_DESTINATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex min-h-11 items-center gap-3 rounded-md px-3 text-text hover:bg-surface-2"
                >
                  <Icon className="size-5" aria-hidden />
                  {t(item.labelKey as never)}
                </Link>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
