'use client';

import { CalendarDays, Droplets, Dumbbell, Utensils } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/lib/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { COMING_SOON_ROUTES } from '@/features/dashboard/api/recommendation-action';

const ACTIONS = [
  { id: 'startWorkout', href: '/workouts', icon: Dumbbell },
  { id: 'logMeal', href: '/nutrition', icon: Utensils },
  { id: 'logWater', href: '/nutrition', icon: Droplets },
  { id: 'viewPlan', href: '/dashboard', icon: CalendarDays },
] as const;

export function QuickActions() {
  const t = useTranslations('dashboard.quickActions');
  const router = useRouter();
  const { notify } = useToast();

  const handleAction = (href: string) => {
    if (COMING_SOON_ROUTES.has(href)) {
      notify({ type: 'info', messageKey: 'dashboard.quickActions.comingSoon' });
      return;
    }
    router.push(href);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {ACTIONS.map(({ id, href, icon: Icon }) => (
        <Button
          key={id}
          variant="secondary"
          leftIcon={<Icon className="size-4" aria-hidden />}
          onClick={() => handleAction(href)}
          aria-label={t(id)}
        >
          {t(id)}
        </Button>
      ))}
    </div>
  );
}
