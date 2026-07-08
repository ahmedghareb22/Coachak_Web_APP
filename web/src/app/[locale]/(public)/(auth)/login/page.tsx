'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Link, useRouter } from '@/lib/i18n/navigation';
import { loginSchema, type LoginForm } from '@/features/auth/schemas/auth-schemas';
import { useLogin } from '@/features/auth/api/use-auth';
import { env } from '@/config/env';
import { toApiError } from '@/lib/api/errors';
import { toast } from 'sonner';

const DEMO_LOGIN: LoginForm = {
  email: 'rich@coachak.test',
  password: 'CoachakDemo123!',
};

function getLoginErrorMessage(
  apiError: ReturnType<typeof toApiError>,
  t: ReturnType<typeof useTranslations<'auth.login'>>,
) {
  if (apiError.code === 'NETWORK') {
    return t('networkError');
  }

  if (apiError.messageKey === 'auth.login.invalidCredentials') {
    return t('invalidCredentials');
  }

  if (apiError.messageKey === 'auth.login.emailNotVerified') {
    return t('emailNotVerified');
  }

  return t('error');
}

export default function LoginPage() {
  const t = useTranslations('auth.login');
  const login = useLogin();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const showDemoLogin = env.NEXT_PUBLIC_APP_ENV === 'development';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: showDemoLogin ? DEMO_LOGIN : undefined,
  });

  const onSubmit = handleSubmit(async (data) => {
    try {
      const result = await login.mutateAsync(data);
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      if (redirect) {
        router.replace(redirect);
        return;
      }
      router.replace(result.user.onboardingCompleted ? '/dashboard' : '/onboarding');
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(getLoginErrorMessage(apiError, t));
    }
  });

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
              autoComplete="current-password"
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
            <Button type="submit" disabled={login.isPending}>
              {login.isPending ? t('submitting') : t('submit')}
            </Button>
            {showDemoLogin && (
              <div className="flex flex-col gap-2 rounded-xl bg-surface-2 p-3 text-sm text-text-secondary">
                <p>{t('demoHint')}</p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setValue('email', DEMO_LOGIN.email, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue('password', DEMO_LOGIN.password, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                >
                  {t('demoFill')}
                </Button>
              </div>
            )}
            <div className="flex flex-col gap-2 text-sm">
              <Link href="/forgot-password">{t('forgotPassword')}</Link>
              <Link href="/register">{t('createAccount')}</Link>
            </div>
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
