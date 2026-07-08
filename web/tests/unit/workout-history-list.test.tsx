import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { WorkoutHistoryList } from '@/features/workouts/components/workout-history-list';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('WorkoutHistoryList', () => {
  it('renders completed workout entries', () => {
    renderWithIntl(
      <WorkoutHistoryList
        items={[
          {
            id: 'w1',
            workoutName: 'Push Day',
            completedAt: '2026-07-01T10:00:00.000Z',
            durationMinutes: 45,
            setCount: 12,
            totalVolume: 3200,
            exerciseCount: 4,
          },
        ]}
      />,
    );

    expect(screen.getByText('Push Day')).toBeInTheDocument();
    expect(screen.getByText(/45 min/)).toBeInTheDocument();
  });
});
