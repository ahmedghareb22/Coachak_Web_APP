import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { FavoriteToggle } from '@/features/exercises/components/favorite-toggle';
import { renderWithIntl } from '../helpers/render-with-intl';

const mutate = vi.fn();

vi.mock('@/features/exercises/api/use-exercises', () => ({
  useToggleFavorite: () => ({ mutate, isPending: false }),
}));

describe('FavoriteToggle', () => {
  it('calls mutate with favorite state on click', () => {
    renderWithIntl(
      <FavoriteToggle exerciseId="ex-1" isFavorite={false} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /add to favorites/i }));
    expect(mutate).toHaveBeenCalledWith({
      exerciseId: 'ex-1',
      isFavorite: false,
    });
  });
});
