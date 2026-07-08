'use client';

import { Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from '@/lib/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { useDashboardRecommendation } from '@/features/dashboard/api/use-dashboard-recommendation';
import {
  COMING_SOON_ROUTES,
  resolveRecommendationRoute,
} from '@/features/dashboard/api/recommendation-action';

export function AiRecommendationWidget() {
  const t = useTranslations('dashboard.widgets.aiRecommendation');
  const recommendation = useDashboardRecommendation();
  const router = useRouter();
  const { notify } = useToast();

  if (recommendation.isLoading) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10 md:col-span-2">
        <CardHeader>
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (recommendation.isError || !recommendation.data) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10 md:col-span-2">
        <CardHeader>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
            <Sparkles className="size-5 text-primary" aria-hidden />
            {t('fallbackTitle')}
          </h2>
          <CardDescription>{t('fallbackDescription')}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button variant="secondary" onClick={() => recommendation.refetch()}>
            {t('refresh')}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const data = recommendation.data;
  const suggestedAction = data.suggestedAction || t('refresh');
  const route = resolveRecommendationRoute(suggestedAction, data.type);
  const reason = data.reason || t('fallbackDescription');
  const recommendationText = data.recommendation || t('fallbackDescription');

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/10 to-secondary/10 md:col-span-2">
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Sparkles className="size-5 text-primary" aria-hidden />
          {t('title')}
        </h2>
        <CardDescription>{reason}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-text">{recommendationText}</p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            if (!route || COMING_SOON_ROUTES.has(route)) {
              notify({
                type: 'info',
                messageKey: 'dashboard.widgets.aiRecommendation.comingSoon',
              });
              return;
            }
            router.push(route);
          }}
        >
          {suggestedAction}
        </Button>
        <Button variant="secondary" onClick={() => recommendation.refetch()}>
          {t('refresh')}
        </Button>
      </CardFooter>
    </Card>
  );
}
