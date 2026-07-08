'use client';

import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import type { ExerciseListItem } from '../api/types';
import { FavoriteToggle } from './favorite-toggle';

type ExerciseCardProps = {
  exercise: ExerciseListItem;
};

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const t = useTranslations('exercises');

  return (
    <Card interactive className="relative p-0">
      <Link
        href={`/exercises/${exercise.id}`}
        className="flex min-h-11 flex-col gap-3 p-4 pe-14"
      >
        <CardHeader className="gap-1 p-0">
          <h2 className="text-base font-semibold text-text">{exercise.name}</h2>
          <div className="flex flex-wrap gap-2">
            {exercise.muscleGroup && (
              <Badge variant="default">{exercise.muscleGroup}</Badge>
            )}
            {exercise.difficulty && (
              <Badge variant="ai">
                {t(`difficulty.${exercise.difficulty as 'beginner' | 'intermediate' | 'advanced'}`)}
              </Badge>
            )}
            {exercise.equipmentWarning && (
              <Badge variant="premium" className="gap-1">
                <AlertTriangle className="size-3" aria-hidden />
                {t('equipmentWarning')}
              </Badge>
            )}
          </div>
        </CardHeader>
        {exercise.category && (
          <CardContent className="p-0 text-sm text-text-secondary">
            {(['strength', 'cardio', 'flexibility', 'other'] as const).includes(
              exercise.category as 'strength',
            )
              ? t(`category.${exercise.category as 'strength'}`)
              : exercise.category}
          </CardContent>
        )}
      </Link>
      <div className="absolute end-3 top-3">
        <FavoriteToggle
          exerciseId={exercise.id}
          isFavorite={exercise.isFavorite}
        />
      </div>
    </Card>
  );
}
