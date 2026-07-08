'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { usePersonalRecords } from '@/features/workouts/api/use-personal-records';

export default function PersonalRecordsPage() {
  const t = useTranslations('workouts.personalRecords');
  const query = usePersonalRecords();

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" asChild className="self-start">
          <Link href="/workouts">{t('back')}</Link>
        </Button>
        <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
        <p className="text-text-secondary">{t('subtitle')}</p>
      </div>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        isEmpty={query.data?.items.length === 0}
        onRetry={() => query.refetch()}
      >
        {(data) => (
          <div className="flex flex-col gap-4">
            {data.items.map((group) => (
              <Card key={group.exerciseId}>
                <CardHeader>
                  <CardTitle className="text-base">
                    <Link
                      href={`/exercises/${group.exerciseId}`}
                      className="hover:underline"
                    >
                      {group.exerciseName}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-3">
                    {group.records.map((record) => (
                      <li
                        key={`${record.metric}-${record.achievedAt}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <Badge variant="new">
                          {t(`metrics.${record.metric as 'max_weight' | 'max_reps' | 'max_set_volume'}`)}
                        </Badge>
                        <span className="font-numeric font-medium text-text">
                          {record.value} {record.unit}
                        </span>
                        <span className="text-text-muted">
                          {new Date(record.achievedAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </QueryBoundary>
    </div>
  );
}
