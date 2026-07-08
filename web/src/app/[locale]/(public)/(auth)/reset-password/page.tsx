'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Link } from '@/lib/i18n/navigation';
import { resetPasswordSchema } from '@/features/auth/schemas/auth-schemas';
import { useResetPassword } from '@/features/auth/api/use-password-reset';
import { toast } from 'sonner';

type FormValues = {
  password: string;
  confirmPassword: string;
};

export default function ResetPasswordPage() {
  const t = useTranslations('auth.resetPassword');
  const params = useSearchParams();
  const reset = useResetPassword();
  const [done, setDone] = useState(false);
  const token = params.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    if (!token) {
      toast.error(t('invalidToken'));
      return;
    }
    try {
      await reset.mutateAsync({ token, password: data.password });
      setDone(true);
    } catch {
      toast.error(t('error'));
    }
  });

  if (!token) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('invalidToken')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/forgot-password">
              <Button>{t('requestNew')}</Button>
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
          <CardTitle>{t('title')}</CardTitle>
        </CardHeader>
        <CardContent>
          {done ? (
            <Link href="/login">
              <Button>{t('goToLogin')}</Button>
            </Link>
          ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              <Field
                label={t('passwordLabel')}
                type="password"
                autoComplete="new-password"
                errorMessage={errors.password?.message}
                {...register('password')}
              />
              <Field
                label={t('confirmPasswordLabel')}
                type="password"
                autoComplete="new-password"
                errorMessage={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <Button type="submit" disabled={reset.isPending}>
                {reset.isPending ? t('submitting') : t('submit')}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
