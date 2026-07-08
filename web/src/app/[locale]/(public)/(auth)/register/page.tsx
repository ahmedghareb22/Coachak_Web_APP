'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Link } from '@/lib/i18n/navigation';
import { registerSchema, type RegisterForm } from '@/features/auth/schemas/auth-schemas';
import { useRegister } from '@/features/auth/api/use-auth';
import { env } from '@/config/env';
import { toast } from 'sonner';

export default function RegisterPage() {
  const t = useTranslations('auth.register');
  const registerMutation = useRegister();
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async (data) => {
    try {
      await registerMutation.mutateAsync(data);
      setSubmitted(true);
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  });

  if (submitted) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('successTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-text-muted">{t('successDescription')}</p>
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
          <CardTitle>{t('title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Field
              label={t('fullNameLabel')}
              errorMessage={errors.fullName?.message}
              {...register('fullName')}
            />
            <Field
              label={t('emailLabel')}
              type="email"
              autoComplete="email"
              errorMessage={errors.email?.message}
              {...register('email')}
            />
            <Field
              label={t('passwordLabel')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              errorMessage={errors.password?.message}
              {...register('password')}
            />
            <Button
              type="button"
              variant="ghost"
              className="self-start"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? t('hidePassword') : t('showPassword')}
            </Button>
            <Button type="submit" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? t('submitting') : t('submit')}
            </Button>
            <Link href="/login" className="text-sm">
              {t('haveAccount')}
            </Link>
            <a
              href={`${env.NEXT_PUBLIC_API_BASE_URL}/auth/google`}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium"
            >
              {t('google')}
            </a>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
