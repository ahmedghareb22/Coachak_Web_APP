'use client';

import { LogOut, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ThemeSwitcher } from './theme-switcher';
import { LanguageSwitcher } from './language-switcher';
import { useLogout } from '@/features/auth/api/use-auth';
import { useRouter } from '@/lib/i18n/navigation';
import { useSessionStore } from '@/stores/session-store';
import { NotificationsCenter } from '@/features/dashboard/components/notifications-center';

export function Header() {
  const t = useTranslations('common');
  const tAuth = useTranslations('auth.login');
  const logout = useLogout();
  const router = useRouter();
  const user = useSessionStore((s) => s.user);

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
    } finally {
      router.replace('/login');
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur md:px-6">
      <div className="flex flex-1 items-center gap-3">
        <span className="text-lg font-semibold text-text lg:hidden">
          {t('appName')}
        </span>
        <div className="relative hidden max-w-md flex-1 md:block">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-text-muted"
            aria-hidden
          />
          <Input
            type="search"
            placeholder={t('loading')}
            className="ps-10"
            aria-label={t('loading')}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <NotificationsCenter />
        <ThemeSwitcher />
        <LanguageSwitcher />
        {user && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleLogout()}
            leftIcon={<LogOut className="size-4" />}
            aria-label={tAuth('submit')}
          >
            <span className="hidden sm:inline">{tAuth('submit')}</span>
          </Button>
        )}
        <Avatar size={40}>
          <AvatarFallback>
            {user?.fullName?.slice(0, 2).toUpperCase() ?? 'CK'}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
