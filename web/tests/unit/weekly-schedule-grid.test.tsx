import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { WeeklyScheduleGrid } from '@/features/workouts/components/weekly-schedule-grid';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('WeeklyScheduleGrid', () => {
  it('assigns templates and starts scheduled workouts', () => {
    const onAssign = vi.fn();
    const onStartWorkout = vi.fn();

    renderWithIntl(
      <WeeklyScheduleGrid
        entries={[
          {
            weekday: 'mon',
            isWorkoutDay: true,
            templateId: 'tpl-1',
            templateName: 'Push Day',
          },
        ]}
        templates={[{ id: 'tpl-1', name: 'Push Day', exerciseCount: 3, updatedAt: '' }]}
        onAssign={onAssign}
        onStartWorkout={onStartWorkout}
      />,
    );

    fireEvent.change(screen.getByLabelText(/template for monday/i), {
      target: { value: '' },
    });
    expect(onAssign).toHaveBeenCalledWith('mon', null);

    fireEvent.click(screen.getByRole('button', { name: /start workout/i }));
    expect(onStartWorkout).toHaveBeenCalledWith('tpl-1');
  });
});
