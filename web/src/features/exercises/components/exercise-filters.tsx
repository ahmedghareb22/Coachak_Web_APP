'use client';

import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import type { ExerciseDifficulty, ExerciseFilters } from '../api/types';

const CATEGORIES = ['strength', 'cardio', 'flexibility', 'other'] as const;
const MUSCLE_GROUPS = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'full_body',
] as const;
const DIFFICULTIES: ExerciseDifficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
];

type ExerciseFiltersProps = {
  filters: ExerciseFilters;
  onChange: (filters: ExerciseFilters) => void;
};

export function ExerciseFiltersBar({ filters, onChange }: ExerciseFiltersProps) {
  const t = useTranslations('exercises.filters');

  const update = (partial: Partial<ExerciseFilters>) => {
    onChange({ ...filters, ...partial, page: 1 });
  };

  return (
    <div className="flex flex-col gap-4">
      <Field
        label={t('search')}
        placeholder={t('searchPlaceholder')}
        value={filters.search ?? ''}
        onChange={(e) => update({ search: e.target.value || undefined })}
        leftIcon={<Search className="size-4" aria-hidden />}
      />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-text">{t('category')}</span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!filters.category ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => update({ category: undefined })}
          >
            {t('all')}
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={filters.category === cat ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => update({ category: cat })}
            >
              {t(`categories.${cat}`)}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-text">{t('muscleGroup')}</span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!filters.muscleGroup ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => update({ muscleGroup: undefined })}
          >
            {t('all')}
          </Button>
          {MUSCLE_GROUPS.map((group) => (
            <Button
              key={group}
              variant={filters.muscleGroup === group ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => update({ muscleGroup: group })}
            >
              {t(`muscleGroups.${group}`)}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-text">{t('difficulty')}</span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!filters.difficulty ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => update({ difficulty: undefined })}
          >
            {t('all')}
          </Button>
          {DIFFICULTIES.map((level) => (
            <Button
              key={level}
              variant={filters.difficulty === level ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => update({ difficulty: level })}
            >
              {t(`difficulties.${level}`)}
            </Button>
          ))}
        </div>
      </div>

      <Button
        variant={filters.favoritesOnly ? 'primary' : 'secondary'}
        onClick={() => update({ favoritesOnly: !filters.favoritesOnly })}
        className="self-start"
      >
        {t('favoritesOnly')}
      </Button>
    </div>
  );
}
