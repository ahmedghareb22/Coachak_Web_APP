import { describe, expect, it } from 'vitest';
import { getOnboardingResumeStep } from '@/features/auth/onboarding-resume';

describe('getOnboardingResumeStep', () => {
  it('resumes at workout days after equipment is saved', () => {
    const step = getOnboardingResumeStep({
      goal: 'muscle_gain',
      experienceLevel: 'intermediate',
      equipment: ['dumbbells'],
      workoutDays: [],
      dietaryPreferences: [],
      allergies: [],
      injuries: [],
      completed: false,
      missing: ['workoutDays'],
    });

    expect(step).toBe(3);
  });

  it('starts at goal when nothing is saved', () => {
    const step = getOnboardingResumeStep({
      goal: null,
      experienceLevel: null,
      equipment: [],
      workoutDays: [],
      dietaryPreferences: [],
      allergies: [],
      injuries: [],
      completed: false,
      missing: ['goal', 'experienceLevel', 'workoutDays'],
    });

    expect(step).toBe(0);
  });
});
