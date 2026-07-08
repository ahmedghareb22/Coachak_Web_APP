import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import DashboardPage from '@/app/[locale]/(app)/dashboard/page';
import en from '@/messages/en.json';
import ar from '@/messages/ar.json';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock('@/stores/session-store', () => ({
  useSessionStore: (selector: (s: { user: { fullName: string; onboardingCompleted: boolean } }) => unknown) =>
    selector({
      user: { fullName: 'Ahmed Rich', onboardingCompleted: true },
    }),
}));

vi.mock('@/features/dashboard/api/use-dashboard-summary', () => ({
  useDashboardSummary: () => ({
    data: {
      greeting: { name: 'Ahmed Rich', partOfDay: 'morning' },
      calories: { current: 1200, target: 2200, unit: 'kcal', known: true },
      protein: { current: 90, target: 150, unit: 'g', known: true },
      workouts: { completedToday: 1, completedThisWeek: 2, weeklyTarget: 3, known: true },
      recovery: { latestScore: 78, trend: 'up', known: true },
      weeklyGoal: { current: 2, target: 3, unit: 'days', known: true },
      streak: { currentDays: 5, known: true },
      generatedAt: new Date().toISOString(),
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard/api/use-daily-plan', () => ({
  useDailyPlan: () => ({
    data: {
      date: '2026-07-05',
      workout: { title: 'Push Day', focus: 'Chest', items: ['Bench'] },
      meals: [{ mealType: 'lunch', description: 'Chicken', calories: 500, protein: 40 }],
      hydration: { targetMl: 2500 },
      recovery: { sleepTarget: '8h', notes: 'Stretch' },
      tasks: ['Warm up'],
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard/api/use-dashboard-recommendation', () => ({
  useDashboardRecommendation: () => ({
    data: {
      type: 'workout',
      recommendation: 'Do a light session',
      reason: 'Recovery is good',
      suggestedAction: 'Start workout',
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard/api/use-notifications', () => ({
  useNotifications: () => ({ data: { items: [], unreadCount: 0 }, isLoading: false }),
  useMarkNotificationRead: () => ({ mutate: vi.fn() }),
  useMarkAllNotificationsRead: () => ({ mutate: vi.fn() }),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ notify: vi.fn() }),
}));

describe.sequential('dashboard accessibility', () => {
  it.each(['en', 'ar'] as const)(
    'renders dashboard content in %s with zero axe violations',
    async (locale) => {
      const messages = locale === 'ar' ? ar : en;
      const { container } = render(
        <NextIntlClientProvider locale={locale} messages={messages}>
          <DashboardPage />
        </NextIntlClientProvider>,
      );
      const results = await axe(container);
      expect(results.violations).toHaveLength(0);
      if (locale === 'en') {
        expect(screen.getByText(/Good morning/i)).toBeInTheDocument();
      } else {
        expect(screen.getByText(/صباح الخير/i)).toBeInTheDocument();
      }
    },
    30_000,
  );
});
