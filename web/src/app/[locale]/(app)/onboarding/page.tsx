'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/lib/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useOnboarding, useUpdateOnboarding } from '@/features/auth/api/use-onboarding';
import { getOnboardingResumeStep } from '@/features/auth/onboarding-resume';
import { useSessionStore } from '@/stores/session-store';
import type { OnboardingResponse } from '@/features/auth/api/types';

const STEPS = [
  'goal',
  'experience',
  'equipment',
  'workoutDays',
  'dietary',
  'allergies',
  'injuries',
] as const;

const GOAL_OPTIONS = ['muscle_gain', 'fat_loss', 'endurance', 'general_fitness'];
const EXPERIENCE_OPTIONS = ['beginner', 'intermediate', 'advanced'];
const EQUIPMENT_OPTIONS = ['bodyweight', 'dumbbells', 'barbell', 'machines', 'bands'];
const DAY_OPTIONS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DIET_OPTIONS = ['halal', 'vegetarian', 'vegan', 'keto', 'balanced'];

type FormState = {
  goal: string;
  experienceLevel: string;
  equipment: string[];
  workoutDays: string[];
  dietaryPreferences: string[];
  allergies: string[];
  injuries: string[];
};

function toFormState(data: OnboardingResponse): FormState {
  return {
    goal: data.goal ?? '',
    experienceLevel: data.experienceLevel ?? '',
    equipment: data.equipment ?? [],
    workoutDays: data.workoutDays ?? [],
    dietaryPreferences: data.dietaryPreferences ?? [],
    allergies: data.allergies ?? [],
    injuries: data.injuries ?? [],
  };
}

function OnboardingWizard({ data }: { data: OnboardingResponse }) {
  const t = useTranslations('onboarding');
  const router = useRouter();
  const update = useUpdateOnboarding();
  const setAuthenticated = useSessionStore((s) => s.setAuthenticated);
  const user = useSessionStore((s) => s.user);
  const [step, setStep] = useState(() => getOnboardingResumeStep(data));
  const [form, setForm] = useState<FormState>(() => toFormState(data));

  const toggleArray = (key: keyof FormState, value: string) => {
    setForm((prev) => {
      const current = prev[key];
      if (!Array.isArray(current)) return prev;
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const saveStep = async () => {
    const result = await update.mutateAsync(form);
    if (result.completed && user) {
      setAuthenticated(
        { ...user, onboardingCompleted: true },
        useSessionStore.getState().accessToken,
      );
      router.replace('/dashboard');
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    }
  };

  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <Progress
        value={progress}
        className="mb-6"
        aria-label={t('progressLabel')}
      />
      <Card>
        <CardHeader>
          <CardTitle>{t(`steps.${current}.title`)}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {current === 'goal' &&
            GOAL_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={form.goal === option ? 'primary' : 'secondary'}
                onClick={() => setForm((f) => ({ ...f, goal: option }))}
              >
                {t(`options.goal.${option}`)}
              </Button>
            ))}
          {current === 'experience' &&
            EXPERIENCE_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={form.experienceLevel === option ? 'primary' : 'secondary'}
                onClick={() => setForm((f) => ({ ...f, experienceLevel: option }))}
              >
                {t(`options.experience.${option}`)}
              </Button>
            ))}
          {current === 'equipment' &&
            EQUIPMENT_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={form.equipment.includes(option) ? 'primary' : 'secondary'}
                onClick={() => toggleArray('equipment', option)}
              >
                {t(`options.equipment.${option}`)}
              </Button>
            ))}
          {current === 'workoutDays' &&
            DAY_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={form.workoutDays.includes(option) ? 'primary' : 'secondary'}
                onClick={() => toggleArray('workoutDays', option)}
              >
                {t(`options.days.${option}`)}
              </Button>
            ))}
          {current === 'dietary' &&
            DIET_OPTIONS.map((option) => (
              <Button
                key={option}
                variant={form.dietaryPreferences.includes(option) ? 'primary' : 'secondary'}
                onClick={() => toggleArray('dietaryPreferences', option)}
              >
                {t(`options.diet.${option}`)}
              </Button>
            ))}
          {current === 'allergies' && (
            <input
              className="h-11 rounded-xl border border-border bg-surface px-4"
              value={form.allergies.join(', ')}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  allergies: e.target.value
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean),
                }))
              }
              placeholder={t('steps.allergies.placeholder')}
            />
          )}
          {current === 'injuries' && (
            <input
              className="h-11 rounded-xl border border-border bg-surface px-4"
              value={form.injuries.join(', ')}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  injuries: e.target.value
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean),
                }))
              }
              placeholder={t('steps.injuries.placeholder')}
            />
          )}
          <Button onClick={() => void saveStep()} disabled={update.isPending}>
            {step === STEPS.length - 1 ? t('finish') : t('next')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const { data, isLoading } = useOnboarding();

  useEffect(() => {
    if (data?.completed) {
      router.replace('/dashboard');
    }
  }, [data?.completed, router]);

  if (isLoading || !data || data.completed) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <Skeleton className="mb-4 h-4 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return <OnboardingWizard key={data.goal ?? 'new'} data={data} />;
}
