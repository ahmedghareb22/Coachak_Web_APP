import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import OnboardingPage from '@/app/[locale]/(app)/onboarding/page';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@/features/auth/api/use-onboarding', () => ({
  useOnboarding: () => ({
    data: {
      goal: 'muscle_gain',
      experienceLevel: 'intermediate',
      equipment: ['dumbbells'],
      workoutDays: [],
      dietaryPreferences: [],
      allergies: [],
      injuries: [],
      completed: false,
      missing: ['workoutDays'],
    },
    isLoading: false,
  }),
  useUpdateOnboarding: () => ({
    mutateAsync: vi.fn().mockResolvedValue({
      completed: false,
      missing: ['workoutDays'],
    }),
    isPending: false,
  }),
}));

vi.mock('@/stores/session-store', () => ({
  useSessionStore: (selector: (state: { user: { id: string }; setAuthenticated: () => void }) => unknown) =>
    selector({
      user: { id: 'user-1' },
      setAuthenticated: vi.fn(),
    }),
}));

describe('onboarding accessibility', () => {
  it.each(['en', 'ar'] as const)(
    'onboarding wizard has no axe violations in %s',
    async (locale) => {
      const { container } = renderWithIntl(<OnboardingPage />, locale);
      const results = await axe(container);
      expect(results.violations).toHaveLength(0);
    },
  );
});
