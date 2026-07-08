'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/lib/i18n/navigation';
import { useSessionStore } from '@/stores/session-store';
import { bootstrapSession } from '@/features/auth/api/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const t = useTranslations('common');
  const status = useSessionStore((s) => s.status);
  const redirectTo = useSessionStore((s) => s.redirectTo);
  const router = useRouter();

  useEffect(() => {
    if (status === 'unknown') {
      void bootstrapSession();
    }
  }, [status]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace(redirectTo ?? '/login');
    }
  }, [status, redirectTo, router]);

  if (status === 'unknown') {
    return (
      <div className="flex min-h-screen flex-col gap-4 p-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
        <p className="text-sm text-text-secondary">{t('loading')}</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-text-secondary">{t('loading')}</p>
      </div>
    );
  }

  return <>{children}</>;
}
