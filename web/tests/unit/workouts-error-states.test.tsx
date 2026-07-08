import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import ExercisesPage from '@/app/[locale]/(app)/exercises/page';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const refetch = vi.fn();

vi.mock('@/features/exercises/api/use-exercises', () => ({
  useExercises: () => ({
    data: undefined,
    isLoading: false,
    isError: true,
    error: new Error('network'),
    refetch,
  }),
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('Workouts error states', () => {
  it('shows retry on exercise library fetch failure', () => {
    renderWithIntl(<ExercisesPage />);
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(refetch).toHaveBeenCalled();
  });
});
