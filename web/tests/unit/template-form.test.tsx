import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { TemplateForm } from '@/features/workouts/components/template-form';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('TemplateForm', () => {
  it('submits valid template data', () => {
    const onSubmit = vi.fn();
    renderWithIntl(
      <TemplateForm submitLabel="Save" onSubmit={onSubmit} />,
    );

    fireEvent.change(screen.getByLabelText(/template name/i), {
      target: { value: 'Push Day' },
    });
    fireEvent.change(screen.getByLabelText(/exercise id/i), {
      target: { value: '00000000-0000-4000-8000-000000000001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Push Day',
      items: [
        {
          exerciseId: '00000000-0000-4000-8000-000000000001',
          sortOrder: 0,
          defaultSets: undefined,
          defaultReps: undefined,
          defaultWeight: undefined,
        },
      ],
    });
  });
});
