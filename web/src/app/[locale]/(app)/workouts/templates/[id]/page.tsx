'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/lib/i18n/navigation';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QueryBoundary } from '@/components/ui/query-boundary';
import { toApiError } from '@/lib/api/errors';
import type { ApiError } from '@/lib/api/types';
import {
  useCreateTemplate,
  useDeleteTemplate,
  useTemplate,
  useUpdateTemplate,
} from '@/features/workouts/api/use-templates';
import { useCreateWorkout } from '@/features/workouts/api/use-workout-session';
import { TemplateForm } from '@/features/workouts/components/template-form';
import { toast } from 'sonner';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function WorkoutTemplateDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const t = useTranslations('workouts.templates');
  const router = useRouter();
  const isNew = id === 'new';
  const query = useTemplate(isNew ? '' : id);
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate(id);
  const deleteTemplate = useDeleteTemplate();
  const createWorkout = useCreateWorkout();

  const apiError: ApiError | null = query.error
    ? toApiError(query.error)
    : null;

  const handleStart = async () => {
    if (isNew) return;
    try {
      const session = await createWorkout.mutateAsync({ templateId: id });
      router.push(`/workouts/session/${session.id}`);
    } catch {
      toast.error(t('startError'));
    }
  };

  if (isNew) {
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" asChild className="self-start">
          <Link href="/workouts/templates">{t('back')}</Link>
        </Button>
        <h1 className="text-2xl font-semibold text-text">{t('create')}</h1>
        <TemplateForm
          submitLabel={t('form.save')}
          isSubmitting={createTemplate.isPending}
          onSubmit={async (data) => {
            try {
              const created = await createTemplate.mutateAsync(data);
              toast.success(t('created'));
              router.push(`/workouts/templates/${created.id}`);
            } catch {
              toast.error(t('saveError'));
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Button variant="ghost" asChild className="self-start">
          <Link href="/workouts/templates">{t('back')}</Link>
        </Button>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            loading={createWorkout.isPending}
            onClick={() => void handleStart()}
          >
            {t('startWorkout')}
          </Button>
          <Button
            variant="danger"
            loading={deleteTemplate.isPending}
            onClick={async () => {
              try {
                await deleteTemplate.mutateAsync(id);
                toast.success(t('deleted'));
                router.push('/workouts/templates');
              } catch {
                toast.error(t('deleteError'));
              }
            }}
          >
            {t('delete')}
          </Button>
        </div>
      </div>

      <QueryBoundary
        isLoading={query.isLoading}
        isError={query.isError}
        error={apiError}
        data={query.data}
        onRetry={() => query.refetch()}
      >
        {(template) => (
          <>
            <h1 className="text-2xl font-semibold text-text">{template.name}</h1>

            <Card>
              <CardHeader>
                <CardTitle>{t('exerciseList')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2">
                  {template.items.map((item, index) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>
                        {index + 1}. {item.exerciseName}
                      </span>
                      <span className="text-text-muted">
                        {[
                          item.defaultSets && t('form.defaultSetsShort', { count: item.defaultSets }),
                          item.defaultReps && t('form.defaultRepsShort', { count: item.defaultReps }),
                          item.defaultWeight != null &&
                            t('form.defaultWeightShort', { kg: item.defaultWeight }),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <TemplateForm
              initialName={template.name}
              initialItems={template.items.map((item) => ({
                exerciseId: item.exerciseId,
                sortOrder: item.sortOrder,
                defaultSets: item.defaultSets ?? undefined,
                defaultReps: item.defaultReps ?? undefined,
                defaultWeight: item.defaultWeight ?? undefined,
              }))}
              submitLabel={t('form.update')}
              isSubmitting={updateTemplate.isPending}
              onSubmit={async (data) => {
                try {
                  await updateTemplate.mutateAsync(data);
                  toast.success(t('updateSuccess'));
                } catch {
                  toast.error(t('saveError'));
                }
              }}
            />
          </>
        )}
      </QueryBoundary>
    </div>
  );
}
