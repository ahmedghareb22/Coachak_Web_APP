import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { RestTimer } from '@/features/workouts/components/rest-timer';
import { useWorkoutSessionStore } from '@/features/workouts/stores/workout-session-store';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/hooks/use-reduced-motion', () => ({
  useReducedMotion: () => false,
}));

describe('RestTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useWorkoutSessionStore.getState().resetSession();
  });

  it('shows countdown and skip control when timer is active', () => {
    useWorkoutSessionStore.getState().startRestTimer(90);

    renderWithIntl(<RestTimer />);

    expect(screen.getByText('1:30')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /skip rest/i })).toBeInTheDocument();
  });
});
