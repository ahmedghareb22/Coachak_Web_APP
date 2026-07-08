'use client';

import { Dumbbell } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { TemplateListItem } from '../api/types';

type TemplateCardProps = {
  template: TemplateListItem;
};

export function TemplateCard({ template }: TemplateCardProps) {
  const t = useTranslations('workouts.templates');

  const updated = new Date(template.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Card interactive className="p-0">
      <Link
        href={`/workouts/templates/${template.id}`}
        className="flex min-h-11 flex-col gap-2 p-4"
      >
        <CardHeader className="gap-2 p-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Dumbbell className="size-4 text-primary" aria-hidden />
            {template.name}
          </CardTitle>
          <CardDescription>{t('updated', { date: updated })}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Badge variant="default">
            {t('exerciseCount', { count: template.exerciseCount })}
          </Badge>
        </CardContent>
      </Link>
    </Card>
  );
}
