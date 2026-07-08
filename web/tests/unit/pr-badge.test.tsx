import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { PrBadge } from '@/features/workouts/components/pr-badge';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('PrBadge', () => {
  it('renders metric and previous value without relying on color alone', () => {
    renderWithIntl(
      <PrBadge
        record={{
          metric: 'max_weight',
          value: 120,
          previousValue: 100,
        }}
      />,
    );

    expect(screen.getByText(/max weight/i)).toBeInTheDocument();
    expect(screen.getByText(/was 100/i)).toBeInTheDocument();
  });
});
