'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/i18n/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useVerifyEmail } from '@/features/auth/api/use-auth';

export default function VerifyEmailPage() {
  const t = useTranslations('auth.verifyEmail');
  const params = useSearchParams();
  const token = params.get('token');
  const verify = useVerifyEmail();

  useEffect(() => {
    if (token) {
      verify.mutate(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per token
  }, [token]);

  if (!token) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('errorTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-text-muted">{t('errorDescription')}</p>
            <Link href="/login">
              <Button variant="secondary">{t('goToLogin')}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verify.isPending) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('pendingTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (verify.isSuccess) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('successTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button>{t('goToLogin')}</Button>
            </Link>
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
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-text-muted">{t('errorDescription')}</p>
          <Link href="/login">
            <Button variant="secondary">{t('goToLogin')}</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
