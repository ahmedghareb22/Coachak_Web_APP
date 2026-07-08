import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { ExerciseCard } from '@/features/exercises/components/exercise-card';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('@/features/exercises/api/use-exercises', () => ({
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('ExerciseCard', () => {
  it('renders exercise name and difficulty badge', () => {
    renderWithIntl(
      <ExerciseCard
        exercise={{
          id: '1',
          name: 'Bench Press',
          muscleGroup: 'chest',
          difficulty: 'intermediate',
          category: 'strength',
          isFavorite: false,
          equipmentWarning: false,
        }}
      />,
    );

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
  });
});
