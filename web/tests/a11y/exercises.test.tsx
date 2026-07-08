import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import ExercisesPage from '@/app/[locale]/(app)/exercises/page';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('@/features/exercises/api/use-exercises', () => ({
  useExercises: () => ({
    data: {
      items: [
        {
          id: '1',
          name: 'Squat',
          muscleGroup: 'legs',
          difficulty: 'beginner',
          category: 'strength',
          isFavorite: false,
          equipmentWarning: false,
        },
      ],
      page: 1,
      totalPages: 1,
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('Exercises a11y', () => {
  it('has no axe violations in English', async () => {
    const { container } = renderWithIntl(<ExercisesPage />);
    expect(await axe(container)).toHaveNoViolations();
  }, 15_000);

  it('has no axe violations in Arabic RTL', async () => {
    const { container } = renderWithIntl(<ExercisesPage />, 'ar');
    expect(await axe(container)).toHaveNoViolations();
  }, 15_000);
});
