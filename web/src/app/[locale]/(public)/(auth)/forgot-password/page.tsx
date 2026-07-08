'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Link } from '@/lib/i18n/navigation';
import {
  forgotPasswordSchema,
  type ForgotPasswordForm,
} from '@/features/auth/schemas/auth-schemas';
import { useForgotPassword } from '@/features/auth/api/use-password-reset';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth.forgotPassword');
  const forgot = useForgotPassword();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    await forgot.mutateAsync(data);
    setSent(true);
  });

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <p className="text-sm text-text-muted">{t('success')}</p>
          ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              <Field
                label={t('emailLabel')}
                type="email"
                autoComplete="email"
                errorMessage={errors.email?.message}
                {...register('email')}
              />
              <Button type="submit" disabled={forgot.isPending}>
                {forgot.isPending ? t('submitting') : t('submit')}
              </Button>
            </form>
          )}
          <Link href="/login" className="mt-4 inline-block text-sm">
            {t('backToLogin')}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
