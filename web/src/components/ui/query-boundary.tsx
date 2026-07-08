'use client';

import type { ApiError } from '@/lib/api/types';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type QueryBoundaryProps<T> = {
  isLoading: boolean;
  isError: boolean;
  error: ApiError | null;
  data: T | undefined;
  isEmpty?: boolean;
  onRetry?: () => void;
  loadingFallback?: React.ReactNode;
  children: (data: T) => React.ReactNode;
};

export function QueryBoundary<T>({
  isLoading,
  isError,
  error,
  data,
  isEmpty,
  onRetry,
  loadingFallback,
  children,
}: QueryBoundaryProps<T>) {
  const t = useTranslations('errors');
  const tCommon = useTranslations('common');

  if (isLoading) {
    return (
      loadingFallback ?? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )
    );
  }

  if (isError && error) {
    const messageKey = error.messageKey.startsWith('errors.')
      ? error.messageKey.slice('errors.'.length)
      : error.messageKey;
    const message = t(messageKey as never);
    return (
      <Card>
        <CardHeader>
          <CardTitle>{tCommon('retry')}</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent>
          {error.retryable && onRetry && (
            <Button onClick={onRetry}>{tCommon('retry')}</Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (isEmpty || data === undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{tCommon('emptyTitle')}</CardTitle>
          <CardDescription>{t('empty_generic')}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return <>{children(data)}</>;
}
