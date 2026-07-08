import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { SetEntryForm } from '@/features/workouts/components/set-entry-form';
import { renderWithIntl } from '../helpers/render-with-intl';

const mutateAsync = vi.fn();

vi.mock('@/features/workouts/api/use-workout-session', () => ({
  useLogSet: () => ({
    mutateAsync,
    isPending: false,
  }),
}));

describe('SetEntryForm', () => {
  const exercise = {
    exerciseId: 'ex-1',
    name: 'Push-up',
    sets: [],
    plannedDefaults: { reps: 10, weight: 0 },
  };

  it('shows bodyweight hint when weight is zero', () => {
    renderWithIntl(<SetEntryForm workoutId="w-1" exercise={exercise} />);
    expect(
      screen.getByText(/leave weight at 0 for bodyweight/i),
    ).toBeInTheDocument();
  });

  it('submits reps and weight to log set mutation', async () => {
    mutateAsync.mockResolvedValueOnce({ newPersonalRecords: [] });
    renderWithIntl(<SetEntryForm workoutId="w-1" exercise={exercise} />);

    fireEvent.change(screen.getByLabelText(/reps/i), {
      target: { value: '12' },
    });
    fireEvent.click(screen.getByRole('button', { name: /log set/i }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        exerciseId: 'ex-1',
        reps: 12,
        weight: 0,
      });
    });
  });
});
