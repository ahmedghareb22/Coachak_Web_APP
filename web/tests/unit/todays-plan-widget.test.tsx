import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { TodaysPlanWidget } from '@/features/dashboard/components/todays-plan-widget';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/features/dashboard/api/use-daily-plan', () => ({
  useDailyPlan: () => ({
    data: {
      date: '2026-07-08',
      workout: null,
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

describe('TodaysPlanWidget', () => {
  it('renders safely when optional plan sections are missing', () => {
    renderWithIntl(<TodaysPlanWidget />);

    expect(screen.getByText('Today\'s Plan')).toBeInTheDocument();
    expect(screen.getByText('Rest or recovery day')).toBeInTheDocument();
    expect(screen.getByText('0 meals planned')).toBeInTheDocument();
    expect(screen.getByText('Hydration target: 0 ml')).toBeInTheDocument();
  });
});
