'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { profileSchema, type ProfileForm } from '@/features/auth/schemas/auth-schemas';
import { useMe } from '@/features/auth/api/use-auth';
import { useDeleteAccount, useUpdateProfile } from '@/features/auth/api/use-profile';
import { useRevokeSession, useSessions } from '@/features/auth/api/use-sessions';
import { toast } from 'sonner';
import { useState } from 'react';

export default function ProfilePage() {
  const t = useTranslations('profile');
  const { data, isLoading } = useMe();
  const updateProfile = useUpdateProfile();
  const deleteAccount = useDeleteAccount();
  const { data: sessions } = useSessions();
  const revokeSession = useRevokeSession();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (data) {
      reset({
        fullName: data.fullName ?? undefined,
        age: data.age ?? undefined,
        gender: data.gender ?? undefined,
        heightCm: data.heightCm ?? undefined,
        weightKg: data.weightKg ?? undefined,
        goal: data.goal ?? undefined,
        activityLevel: data.activityLevel ?? undefined,
        fitnessLevel: data.fitnessLevel ?? undefined,
        preferredLanguage: (data.preferredLanguage as 'ar' | 'en' | null) ?? undefined,
      });
    }
  }, [data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync(values);
      toast.success(t('saved'));
    } catch {
      toast.error(t('saveError'));
    }
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
            <Field label={t('fullName')} errorMessage={errors.fullName?.message} {...register('fullName')} />
            <Field
              label={t('age')}
              type="number"
              errorMessage={errors.age?.message}
              {...register('age', { valueAsNumber: true })}
            />
            <Field label={t('gender')} errorMessage={errors.gender?.message} {...register('gender')} />
            <Field
              label={t('height')}
              type="number"
              errorMessage={errors.heightCm?.message}
              {...register('heightCm', { valueAsNumber: true })}
            />
            <Field
              label={t('weight')}
              type="number"
              errorMessage={errors.weightKg?.message}
              {...register('weightKg', { valueAsNumber: true })}
            />
            <Field label={t('goal')} errorMessage={errors.goal?.message} {...register('goal')} />
            <Field label={t('activityLevel')} errorMessage={errors.activityLevel?.message} {...register('activityLevel')} />
            <Field label={t('fitnessLevel')} errorMessage={errors.fitnessLevel?.message} {...register('fitnessLevel')} />
            <Field
              label={t('preferredLanguage')}
              errorMessage={errors.preferredLanguage?.message}
              {...register('preferredLanguage')}
            />
            <div className="md:col-span-2">
              <Button type="submit" disabled={updateProfile.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('sessionsTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {sessions?.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between rounded-xl border border-border p-4"
            >
              <div>
                <p className="text-sm font-medium">
                  {session.userAgent ?? t('unknownDevice')}
                  {session.current ? ` (${t('current')})` : ''}
                </p>
                <p className="text-xs text-text-muted">
                  {new Date(session.lastUsedAt).toLocaleString()}
                </p>
              </div>
              {!session.current && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => revokeSession.mutate(session.id)}
                >
                  {t('revoke')}
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('deleteTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            {t('deleteAccount')}
          </Button>
        </CardContent>
      </Card>

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('deleteConfirmTitle')}
        description={t('deleteConfirmDescription')}
        confirmLabel={t('deleteConfirm')}
        variant="danger"
        onConfirm={() => deleteAccount.mutate()}
      />
    </div>
  );
}
