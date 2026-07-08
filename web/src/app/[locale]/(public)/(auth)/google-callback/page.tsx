'use client';

import { useEffect } from 'react';
import { useRouter } from '@/lib/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { bootstrapSession } from '@/features/auth/api/use-auth';
import { useSessionStore } from '@/stores/session-store';

export default function GoogleCallbackPage() {
  const t = useTranslations('auth.googleCallback');
  const router = useRouter();
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    void bootstrapSession().then((ok) => {
      if (!ok) return;
      const current = useSessionStore.getState().user;
      router.replace(current?.onboardingCompleted ? '/dashboard' : '/onboarding');
    });
  }, [router]);

  if (!user) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('loadingTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>{t('errorTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => router.replace('/login')}>{t('goToLogin')}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
