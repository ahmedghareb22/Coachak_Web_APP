'use client';

import type { LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ApiError } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { MetricProgress } from '@/features/dashboard/api/types';

type StatWidgetProps = {
  title: string;
  description?: string;
  icon: LucideIcon;
  metric?: MetricProgress;
  isLoading: boolean;
  isError: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription: string;
  ariaLabel: string;
  renderValue?: (metric: MetricProgress) => React.ReactNode;
};

export function StatWidget({
  title,
  description,
  icon: Icon,
  metric,
  isLoading,
  isError,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  ariaLabel,
  renderValue,
}: StatWidgetProps) {
  const tCommon = useTranslations('common');

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="mt-4 h-2 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-text">{title}</h2>
          <CardDescription>{tCommon('retry')}</CardDescription>
        </CardHeader>
        <CardContent>
          {error?.retryable && onRetry && (
            <Button onClick={onRetry}>{tCommon('retry')}</Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!metric || !metric.known) {
    return (
      <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon className="size-5" aria-hidden />
          {emptyTitle}
        </h2>
        <CardDescription>{emptyDescription}</CardDescription>
      </CardHeader>
      </Card>
    );
  }

  const progress =
    metric.target && metric.target > 0
      ? Math.min(100, Math.round((metric.current / metric.target) * 100))
      : 0;

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon className="size-5" aria-hidden />
          {title}
        </h2>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {renderValue ? (
          renderValue(metric)
        ) : (
          <p className="font-numeric text-2xl text-text">
            {metric.current}
            {metric.target != null && (
              <span className="text-sm text-text-secondary">
                {' '}
                / {metric.target} {metric.unit}
              </span>
            )}
          </p>
        )}
        {metric.target != null && (
          <Progress value={progress} aria-label={ariaLabel} />
        )}
      </CardContent>
    </Card>
  );
}
