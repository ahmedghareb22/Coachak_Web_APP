import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { HoldTimer } from '@/features/vision/components/hold-timer';
import { RepCounter } from '@/features/vision/components/rep-counter';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('vision counters', () => {
  it('renders rep count with aria-live region', () => {
    renderWithIntl(<RepCounter count={12} />);
    const region = screen.getByText('12').closest('[aria-live="polite"]');
    expect(region).toBeTruthy();
  });

  it('renders hold timer with aria-live region', () => {
    renderWithIntl(<HoldTimer seconds={45} />);
    const region = screen.getByText('0:45').closest('[aria-live="polite"]');
    expect(region).toBeTruthy();
  });
});
