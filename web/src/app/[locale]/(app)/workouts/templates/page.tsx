'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import { useTemplates } from '@/features/workouts/api/use-templates';
import { TemplateCard } from '@/features/workouts/components/template-card';

export default function WorkoutTemplatesPage() {
  const t = useTranslations('workouts.templates');
  const query = useTemplates();

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Button variant="ghost" asChild className="self-start">
            <Link href="/workouts">{t('back')}</Link>
          </Button>
          <h1 className="text-2xl font-semibold text-text">{t('title')}</h1>
          <p className="text-text-secondary">{t('subtitle')}</p>
        </div>
        <Button asChild leftIcon={<Plus className="size-4" aria-hidden />}>
          <Link href="/workouts/templates/new">{t('create')}</Link>
        </Button>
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.items.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        )}
      </QueryBoundary>
    </div>
  );
}
