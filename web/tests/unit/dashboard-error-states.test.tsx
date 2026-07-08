import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import DashboardPage from '@/app/[locale]/(app)/dashboard/page';
import type {
  DailyPlan,
  DashboardRecommendation,
  DashboardSummary,
} from '@/features/dashboard/api/types';
import en from '@/messages/en.json';

const summaryData: DashboardSummary = {
  greeting: { name: 'Ahmed Rich', partOfDay: 'morning' },
  calories: { current: 1200, target: 2200, unit: 'kcal', known: true },
  protein: { current: 90, target: 150, unit: 'g', known: true },
  workouts: { completedToday: 1, completedThisWeek: 2, weeklyTarget: 3, known: true },
  recovery: { latestScore: 78, trend: 'up', known: true },
  weeklyGoal: { current: 2, target: 3, unit: 'days', known: true },
  streak: { currentDays: 5, known: true },
  generatedAt: new Date().toISOString(),
};

const summaryState: {
  data: DashboardSummary | undefined;
  isLoading: boolean;
  isError: boolean;
  error: null;
  refetch: ReturnType<typeof vi.fn>;
} = {
  data: summaryData,
  isLoading: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
};

const dailyPlanData: DailyPlan = {
  date: '2026-07-05',
  workout: { title: 'Push Day', focus: 'Chest', items: ['Bench'] },
  meals: [],
  hydration: { targetMl: 2500 },
  recovery: { sleepTarget: '8h', notes: 'Stretch' },
  tasks: [],
};

const dailyPlanState: {
  data: DailyPlan | null;
  isLoading: boolean;
  isError: boolean;
  refetch: ReturnType<typeof vi.fn>;
} = {
  data: dailyPlanData,
  isLoading: false,
  isError: false,
  refetch: vi.fn(),
};

const recommendationData: DashboardRecommendation = {
  type: 'workout',
  recommendation: 'Do a light session',
  reason: 'Recovery is good',
  suggestedAction: 'Start workout',
};

const recommendationState: {
  data: DashboardRecommendation | null;
  isLoading: boolean;
  isError: boolean;
  refetch: ReturnType<typeof vi.fn>;
} = {
  data: recommendationData,
  isLoading: false,
  isError: false,
  refetch: vi.fn(),
};

const notificationsState = {
  data: { items: [{ id: '1', title: 'Welcome', body: 'Hi', type: 'info', readAt: null, createdAt: new Date().toISOString() }], unreadCount: 1 },
  isLoading: false,
  isError: false,
};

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
  useDashboardSummary: () => summaryState,
}));

vi.mock('@/features/dashboard/api/use-daily-plan', () => ({
  useDailyPlan: () => dailyPlanState,
}));

vi.mock('@/features/dashboard/api/use-dashboard-recommendation', () => ({
  useDashboardRecommendation: () => recommendationState,
}));

vi.mock('@/features/dashboard/api/use-notifications', () => ({
  useNotifications: () => notificationsState,
  useMarkNotificationRead: () => ({ mutate: vi.fn() }),
  useMarkAllNotificationsRead: () => ({ mutate: vi.fn() }),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ notify: vi.fn() }),
}));

function renderDashboard() {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <DashboardPage />
    </NextIntlClientProvider>,
  );
}

describe('Dashboard error isolation', () => {
  beforeEach(() => {
    summaryState.isError = false;
    summaryState.isLoading = false;
    summaryState.data = summaryData;
    dailyPlanState.isError = false;
    dailyPlanState.isLoading = false;
    dailyPlanState.data = dailyPlanData;
    recommendationState.isError = false;
    recommendationState.isLoading = false;
    recommendationState.data = recommendationData;
    notificationsState.isError = false;
    notificationsState.isLoading = false;
  });

  it('keeps populated widgets when summary fails', () => {
    summaryState.isError = true;
    summaryState.data = undefined;

    renderDashboard();

    expect(screen.getByText(en.dashboard.widgets.aiRecommendation.title)).toBeInTheDocument();
    expect(screen.getByText('Push Day')).toBeInTheDocument();
  });

  it('keeps summary widgets when daily plan fails', () => {
    dailyPlanState.isError = true;
    dailyPlanState.data = null;

    renderDashboard();

    expect(screen.getByText(en.dashboard.widgets.calories.title)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.todaysPlan.title)).toBeInTheDocument();
    expect(screen.getByText(en.common.retry)).toBeInTheDocument();
  });

  it('shows AI fallback without breaking other widgets when recommendation fails', () => {
    recommendationState.isError = true;
    recommendationState.data = null;

    renderDashboard();

    expect(screen.getByText(en.dashboard.widgets.aiRecommendation.fallbackTitle)).toBeInTheDocument();
    expect(screen.getByText(en.dashboard.widgets.calories.title)).toBeInTheDocument();
  });

  it('renders partial AI recommendation payloads without crashing', () => {
    recommendationState.data = {
      type: 'workout',
      recommendation: 'Start light today',
      reason: 'Recovery is moderate',
    } as DashboardRecommendation;

    renderDashboard();

    expect(screen.getByText('Start light today')).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', {
        name: en.dashboard.widgets.aiRecommendation.refresh,
      }).length,
    ).toBeGreaterThan(0);
  });
});
