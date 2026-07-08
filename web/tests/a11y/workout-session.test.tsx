import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { RestTimer } from '@/features/workouts/components/rest-timer';
import { useWorkoutSessionStore } from '@/features/workouts/stores/workout-session-store';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/hooks/use-reduced-motion', () => ({
  useReducedMotion: () => false,
}));

describe('Workout session a11y', () => {
  it('rest timer has no axe violations in English', async () => {
    useWorkoutSessionStore.getState().resetSession();
    useWorkoutSessionStore.getState().startRestTimer(60);
    const { container } = renderWithIntl(<RestTimer />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('rest timer has no axe violations in Arabic', async () => {
    useWorkoutSessionStore.getState().resetSession();
    useWorkoutSessionStore.getState().startRestTimer(60);
    const { container } = renderWithIntl(<RestTimer />, 'ar');
    expect(await axe(container)).toHaveNoViolations();
  });
});
