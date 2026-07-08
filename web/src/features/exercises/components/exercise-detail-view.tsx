'use client';

import { AlertTriangle, Camera, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ExerciseDetail } from '../api/types';
import { FavoriteToggle } from './favorite-toggle';

type ExerciseDetailViewProps = {
  exercise: ExerciseDetail;
  onStartWorkout?: () => void;
  isStartingWorkout?: boolean;
  onStartVisionAi?: () => void;
  isVisionAiSupported?: boolean;
  isStartingVisionAi?: boolean;
};

export function ExerciseDetailView({
  exercise,
  onStartWorkout,
  isStartingWorkout,
  onStartVisionAi,
  isVisionAiSupported,
  isStartingVisionAi,
}: ExerciseDetailViewProps) {
  const t = useTranslations('exercises');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-text">{exercise.name}</h1>
          <div className="flex flex-wrap gap-2">
            {exercise.muscleGroup && (
              <Badge>{exercise.muscleGroup}</Badge>
            )}
            {exercise.difficulty && (
              <Badge variant="ai">
                {t(`difficulty.${exercise.difficulty as 'beginner' | 'intermediate' | 'advanced'}`)}
              </Badge>
            )}
            {exercise.category && (
              <Badge variant="default">
                {(['strength', 'cardio', 'flexibility', 'other'] as const).includes(
                  exercise.category as 'strength',
                )
                  ? t(`category.${exercise.category as 'strength'}`)
                  : exercise.category}
              </Badge>
            )}
          </div>
        </div>
        <FavoriteToggle
          exerciseId={exercise.id}
          isFavorite={exercise.isFavorite}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {onStartWorkout && (
          <Button
            className="min-h-11 w-full sm:w-auto"
            leftIcon={<Play className="size-4" aria-hidden />}
            loading={isStartingWorkout}
            onClick={onStartWorkout}
          >
            {t('startWorkout')}
          </Button>
        )}
        {isVisionAiSupported && onStartVisionAi && (
          <Button
            className="min-h-11 w-full sm:w-auto"
            variant="secondary"
            leftIcon={<Camera className="size-4" aria-hidden />}
            loading={isStartingVisionAi}
            onClick={onStartVisionAi}
          >
            {t('startVisionAi')}
          </Button>
        )}
      </div>

      {(exercise.equipmentWarning || exercise.injuryWarning) && (
        <div className="flex flex-col gap-2">
          {exercise.equipmentWarning && (
            <div className="flex items-center gap-2 rounded-md bg-warning/10 px-4 py-3 text-sm text-warning">
              <AlertTriangle className="size-4 shrink-0" aria-hidden />
              {t('detail.equipmentWarning')}
            </div>
          )}
          {exercise.injuryWarning && (
            <div className="flex items-center gap-2 rounded-md bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertTriangle className="size-4 shrink-0" aria-hidden />
              {t('detail.injuryWarning')}
            </div>
          )}
        </div>
      )}

      {exercise.mediaUrl && (
        <div className="overflow-hidden rounded-lg bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={exercise.mediaUrl}
            alt={exercise.name}
            className="max-h-64 w-full object-cover"
          />
        </div>
      )}

      {exercise.targetedMuscles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('detail.targetedMuscles')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {exercise.targetedMuscles.map((muscle) => (
                <Badge key={muscle} variant="default">
                  {muscle}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {exercise.equipment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('detail.equipment')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-text-secondary">
              {exercise.equipment.join(', ')}
            </p>
          </CardContent>
        </Card>
      )}

      {exercise.instructions && (
        <Card>
          <CardHeader>
            <CardTitle>{t('detail.instructions')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-text-secondary">
              {exercise.instructions}
            </p>
          </CardContent>
        </Card>
      )}

      {exercise.commonMistakes && (
        <Card>
          <CardHeader>
            <CardTitle>{t('detail.commonMistakes')}</CardTitle>
            <CardDescription>{t('detail.commonMistakesHint')}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-text-secondary">
              {exercise.commonMistakes}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
