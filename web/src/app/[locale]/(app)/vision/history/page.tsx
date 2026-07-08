'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import { useVisionSessions } from '@/features/vision/api/use-vision-sessions';

export default function VisionHistoryPage() {
  const t = useTranslations('vision.history');
  const query = useVisionSessions();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
          <p className="text-text-secondary">{t('subtitle')}</p>
        </div>
        <Button asChild className="min-h-11">
          <Link href="/vision">{t('startNew')}</Link>
        </Button>
      </div>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error ? toApiError(query.error) : null}
        data={query.data}
        isEmpty={query.data?.items.length === 0}
        onRetry={() => void query.refetch()}
      >
        {(data) => (
          <div className="flex flex-col gap-4">
            {data.items.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <CardTitle>{t(`exercises.${item.exerciseKey}`)}</CardTitle>
                  <CardDescription>
                    {new Date(item.createdAt).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-text-secondary">{t('duration')}</p>
                    <p className="font-medium">{item.durationSeconds}s</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">{t('score')}</p>
                    <p className="font-medium">{item.score ?? '—'}</p>
                  </div>
                  {item.trackingMode === 'reps' && (
                    <div>
                      <p className="text-text-secondary">{t('reps')}</p>
                      <p className="font-medium">{item.repCount ?? 0}</p>
                    </div>
                  )}
                  {item.trackingMode === 'hold' && (
                    <div>
                      <p className="text-text-secondary">{t('hold')}</p>
                      <p className="font-medium">{item.holdSeconds ?? 0}s</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </QueryBoundary>
    </div>
  );
}
