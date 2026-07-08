import type { OnboardingResponse } from '@/features/auth/api/types';

export function getOnboardingResumeStep(data: OnboardingResponse): number {
  if (!data.goal) return 0;
  if (!data.experienceLevel) return 1;
  if (data.missing.includes('workoutDays')) {
    if ((data.equipment?.length ?? 0) > 0) return 3;
    return 2;
  }
  if (!data.completed) {
    if ((data.dietaryPreferences?.length ?? 0) === 0) return 4;
    if ((data.allergies?.length ?? 0) === 0) return 5;
    return 6;
  }
  return 0;
}
