'use client';

import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useToggleFavorite } from '../api/use-exercises';

type FavoriteToggleProps = {
  exerciseId: string;
  isFavorite: boolean;
};

export function FavoriteToggle({ exerciseId, isFavorite }: FavoriteToggleProps) {
  const t = useTranslations('exercises');
  const toggle = useToggleFavorite();

  return (
    <Button
      variant="icon"
      size="icon"
      aria-label={isFavorite ? t('unfavorite') : t('favorite')}
      aria-pressed={isFavorite}
      loading={toggle.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle.mutate({ exerciseId, isFavorite });
      }}
    >
      <Heart
        className={isFavorite ? 'size-5 fill-danger text-danger' : 'size-5'}
        aria-hidden
      />
    </Button>
  );
}
