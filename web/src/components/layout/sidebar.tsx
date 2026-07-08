'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/lib/i18n/navigation';
import { NAV_DESTINATIONS } from '@/config/navigation';
import { useUiStore } from '@/stores/ui-store';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const t = useTranslations('nav');
  const tA11y = useTranslations('a11y');
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        'hidden h-full shrink-0 flex-col border-e border-border bg-surface transition-[width] duration-[var(--duration-normal)] lg:flex',
        sidebarCollapsed ? 'w-20' : 'w-[280px]',
      )}
    >
      <div className="flex items-center justify-end p-4">
        <Button
          variant="icon"
          size="icon"
          onClick={toggleSidebar}
          aria-label={
            sidebarCollapsed
              ? tA11y('expandSidebar')
              : tA11y('collapseSidebar')
          }
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="size-5" />
          ) : (
            <PanelLeftClose className="size-5" />
          )}
        </Button>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 pb-4">
        {NAV_DESTINATIONS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-[var(--duration-normal)]',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-text-secondary hover:bg-surface-2 hover:text-text',
                sidebarCollapsed && 'justify-center px-2',
              )}
            >
              <Icon className="size-6 shrink-0" aria-hidden />
              {!sidebarCollapsed && <span>{t(item.labelKey as never)}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
