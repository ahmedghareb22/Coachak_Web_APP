import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import DashboardPage from '@/app/[locale]/(app)/dashboard/page';
import en from '@/messages/en.json';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock('@/stores/session-store', () => ({
  useSessionStore: (selector: (s: { user: { fullName: string; onboardingCompleted: boolean } }) => unknown) =>
    selector({
      user: { fullName: 'Cold User', onboardingCompleted: true },
    }),
}));

const coldSummary = {
  greeting: { name: 'Cold User', partOfDay: 'morning' },
  calories: { current: 0, target: 2000, unit: 'kcal', known: false },
  protein: { current: 0, target: 120, unit: 'g', known: false },
  workouts: { completedToday: 0, completedThisWeek: 0, weeklyTarget: 3, known: false },
  recovery: { latestScore: null, trend: null, known: false },
  weeklyGoal: { current: 0, target: 3, unit: 'days', known: false },
  streak: { currentDays: 0, known: false },
  generatedAt: new Date().toISOString(),
};

vi.mock('@/features/dashboard/api/use-dashboard-summary', () => ({
  useDashboardSummary: () => ({
    data: coldSummary,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard/api/use-daily-plan', () => ({
  useDailyPlan: () => ({
    data: null,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard/api/use-dashboard-recommendation', () => ({
  useDashboardRecommendation: () => ({
    data: null,
    isLoading: false,
    isError: true,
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

describe('Dashboard empty states', () => {
  it('shows instructive empty states for cold-start summary data', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <DashboardPage />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(en.dashboard.widgets.calories.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.protein.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.workouts.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.recovery.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.weeklyGoal.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.streak.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.todaysPlan.emptyTitle)).toBeInTheDocument();
  });
});
