'use client';

import { useEffect } from 'react';
import { useRouter } from '@/lib/i18n/navigation';
import { useSessionStore } from '@/stores/session-store';
import { useDashboardSummary } from '@/features/dashboard/api/use-dashboard-summary';
import { GreetingHeader } from '@/features/dashboard/components/greeting-header';
import { QuickActions } from '@/features/dashboard/components/quick-actions';
import { TodaysPlanWidget } from '@/features/dashboard/components/todays-plan-widget';
import { CaloriesWidget } from '@/features/dashboard/components/calories-widget';
import { ProteinWidget } from '@/features/dashboard/components/protein-widget';
import { WorkoutProgressWidget } from '@/features/dashboard/components/workout-progress-widget';
import { RecoveryWidget } from '@/features/dashboard/components/recovery-widget';
import { WeeklyGoalWidget } from '@/features/dashboard/components/weekly-goal-widget';
import { StreakWidget } from '@/features/dashboard/components/streak-widget';
import { AiRecommendationWidget } from '@/features/dashboard/components/ai-recommendation-widget';
import { NotificationsCenter } from '@/features/dashboard/components/notifications-center';

export default function DashboardPage() {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const summary = useDashboardSummary();

  useEffect(() => {
    if (user && !user.onboardingCompleted) {
      router.replace('/onboarding');
    }
  }, [user, router]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <GreetingHeader summary={summary.data} />
        <NotificationsCenter />
      </div>

      <QuickActions />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <TodaysPlanWidget />
        <CaloriesWidget />
        <ProteinWidget />
        <WorkoutProgressWidget />
        <RecoveryWidget />
        <WeeklyGoalWidget />
        <StreakWidget />
        <AiRecommendationWidget />
      </div>
    </div>
  );
}
